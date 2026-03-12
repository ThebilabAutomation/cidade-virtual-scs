import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { renderMarkdown } from "@/lib/markdown";
import { Send, Trash2, Square } from "lucide-react";
import { User } from "@supabase/supabase-js";
import SuggestionCards from "./SuggestionCards";

const PROCESS_MESSAGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-message`;
const PROFILES = ["Geral", "Corretor", "Engenheiro", "Incorporador", "Investidor"];

/** 95s — above Edge Function's 90s n8n timeout */
const REQUEST_TIMEOUT_MS = 95_000;

interface Message {
  role: string;
  content: string;
}

interface Profile {
  full_name: string | null;
  plan: string | null;
  questions_used: number | null;
  questions_limit: number | null;
}

interface ChatPanelProps {
  user: User;
  profile: Profile;
  activeSessionId: string | null;
  selectedProfile: string;
  onProfileChange: (p: string) => void;
  onSessionCreated: (id: string) => void;
  onMessageSent: () => void;
  onClearConversation: () => void;
  clearTrigger?: number;
}

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function getDateStr() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Retorna o token atual. Nunca bloqueia nem lança exceção. */
async function getAccessToken(): Promise<string> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? "";
  } catch {
    return "";
  }
}

export default function ChatPanel({
  user,
  profile,
  activeSessionId,
  selectedProfile,
  onProfileChange,
  onSessionCreated,
  onMessageSent,
  onClearConversation,
  clearTrigger = 0,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const [pendingSuggestion, setPendingSuggestion] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextLoadRef = useRef(false);

  const firstName = (profile.full_name || "Usuário").split(" ")[0];

  // ── Load messages when session changes ────────────────────────────
  useEffect(() => {
    if (!activeSessionId) { setMessages([]); return; }
    if (skipNextLoadRef.current) { skipNextLoadRef.current = false; return; }
    (async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("role, content")
        .eq("session_id", activeSessionId)
        .order("created_at", { ascending: true });
      if (data) setMessages(data.map((m) => ({ role: m.role || "user", content: m.content || "" })));
    })();
  }, [activeSessionId]);

  // ── Auto-scroll ───────────────────────────────────────────────────
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  // ── Force-clear on clearTrigger ──────────────────────────────────
  useEffect(() => {
    if (clearTrigger === 0) return;
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
    setMessages([]);
    setInput("");
    setLimitReached(false);
    setPendingSuggestion(null);
  }, [clearTrigger]);

  // ── Cleanup on unmount ────────────────────────────────────────────
  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  // ── Cancel in-flight request ──────────────────────────────────────
  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
  };

  // ── Send message (synchronous round-trip) ────────────────────────
  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride || input).trim();
    if (!text || sending) return;

    const plan = profile.plan || "gold";
    if (plan !== "premium" && (profile.questions_used ?? 0) >= (profile.questions_limit ?? 50)) {
      setLimitReached(true);
      return;
    }
    setLimitReached(false);
    setInput("");

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    // Create session if needed
    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      const { error } = await supabase.from("chat_sessions").insert({
        id: sessionId,
        user_id: user.id,
        session_title: text.substring(0, 40),
      });
      if (error) {
        console.error("Session error:", error);
        setSending(false);
        return;
      }
      skipNextLoadRef.current = true;
      onSessionCreated(sessionId);
    }

    // Build context (last 4 messages + current)
    const context = [...messages.slice(-4), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      // Pega o token — nunca bloqueia, sempre tenta enviar
      const accessToken = await getAccessToken();

      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const res = await fetch(PROCESS_MESSAGE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          message: text,
          profile: selectedProfile.toLowerCase(),
          session_id: sessionId,
          context,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.status === 429) {
        setLimitReached(true);
        return;
      }

      // Sessão expirada — orienta o usuário a fazer login
      if (res.status === 401) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sua sessão expirou. Por favor, recarregue a página e faça login novamente." },
        ]);
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }

      const assistantText = data?.message || "";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: assistantText || "Não foi possível gerar uma resposta. Tente novamente.",
        },
      ]);
      if (assistantText) onMessageSent();
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "A resposta demorou demais. Tente novamente." },
        ]);
        return;
      }

      console.error("sendMessage error:", err);
      const errorMsg =
        err instanceof Error && err.message && !err.message.startsWith("HTTP")
          ? err.message
          : "Erro ao processar. Tente novamente.";
      setMessages((prev) => [...prev, { role: "assistant", content: errorMsg }]);
    } finally {
      abortRef.current = null;
      setSending(false);
    }
  };

  const handleSend = () => sendMessage();

  // ── Handle suggestion card click ─────────────────────────────────
  useEffect(() => {
    if (pendingSuggestion) {
      sendMessage(pendingSuggestion);
      setPendingSuggestion(null);
    }
  }, [pendingSuggestion]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-screen">
      {/* Header */}
      <div className="px-6 pt-5 pb-3 border-b bg-card">
        <h2 className="font-serif text-xl font-bold">
          {getGreeting()}, {firstName}!
        </h2>
        <p className="text-xs text-muted-foreground capitalize">{getDateStr()}</p>
        <div className="flex gap-2 mt-3 flex-wrap">
          {PROFILES.map((p) => (
            <button
              key={p}
              onClick={() => onProfileChange(p.toLowerCase())}
              className={`rounded-pill px-3 py-1 text-xs font-medium border transition-colors ${
                selectedProfile === p.toLowerCase()
                  ? "bg-accent text-accent-foreground border-primary/30"
                  : "bg-card text-muted-foreground border-border hover:border-primary/20"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {messages.length === 0 && !activeSessionId && (
          <SuggestionCards
            onSelect={(q) => setPendingSuggestion(q)}
            selectedProfile={selectedProfile}
          />
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[75%] rounded-lg px-4 py-3 text-sm shadow-soft ${
                m.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border text-foreground"
              }`}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }}
            />
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-card border rounded-lg px-4 py-3 shadow-soft flex gap-1">
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-3" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t bg-card px-6 py-3">
        {limitReached && (
          <p className="text-destructive text-xs mb-2 font-medium">
            Limite atingido — faça upgrade para continuar.
          </p>
        )}
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte sobre o mercado imobiliário..."
            rows={1}
            className="flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary max-h-28"
          />
          {sending ? (
            <button
              onClick={handleCancel}
              className="shrink-0 rounded-lg bg-destructive text-destructive-foreground p-2 hover:opacity-90 transition-opacity"
              title="Parar"
            >
              <Square size={18} />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="shrink-0 rounded-lg bg-primary text-primary-foreground p-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Send size={18} />
            </button>
          )}
        </div>
        {messages.length > 0 && (
          <button
            onClick={onClearConversation}
            className="flex items-center justify-center gap-1.5 mx-auto mt-2 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 size={13} /> Limpar conversa
          </button>
        )}
      </div>
    </div>
  );
}
