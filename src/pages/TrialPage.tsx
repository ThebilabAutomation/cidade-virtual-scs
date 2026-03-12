import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { renderMarkdown } from "@/lib/markdown";
import { Send, TrendingUp, TrendingDown, Minus, Lock, Trash2, HelpCircle, Crown } from "lucide-react";
import SuggestionCards from "@/components/dashboard/SuggestionCards";
import FAQDialog from "@/components/dashboard/FAQDialog";

const PROCESS_MESSAGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-message`;

const PROFILES = ["Geral", "Corretor", "Engenheiro", "Incorporador", "Investidor"];
const TRIAL_LIMIT = 5;

interface GuestData {
  guest_id: string;
  email: string;
  first_name: string;
  questions_used: number;
  questions_limit: number;
}

interface Message {
  role: string;
  content: string;
}

interface MarketItem {
  label: string;
  value: string;
  trend: string | null;
}

function trendColor(trend: string | null) {
  if (trend === "up") return "text-primary";
  if (trend === "down") return "text-destructive";
  return "text-muted-foreground";
}

function TrendIcon({ trend }: { trend: string | null }) {
  if (trend === "up") return <TrendingUp size={14} className="text-primary" />;
  if (trend === "down") return <TrendingDown size={14} className="text-destructive" />;
  return <Minus size={14} className="text-muted-foreground" />;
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

/* ── Upgrade Overlay ── */
function UpgradeOverlay() {
  const navigate = useNavigate();
  const plans = [
    { name: "Gold", price: "R$97", slug: "gold", highlight: false },
    { name: "Pro", price: "R$197", slug: "pro", highlight: true },
    { name: "Premium", price: "R$397", slug: "premium", highlight: false },
  ];
  return (
    <div className="absolute inset-0 z-20 backdrop-blur-sm bg-card/90 flex items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="text-4xl mb-3">🎯</div>
        <h2 className="font-serif text-2xl font-bold mb-2">
          Você usou suas {TRIAL_LIMIT} perguntas gratuitas!
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Gostou da análise? Continue com o ImobSul Intelligence
        </p>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {plans.map((p) => (
            <button
              key={p.slug}
              onClick={() => navigate(`/register?plan=${p.slug}`)}
              className={`rounded-lg border p-3 text-center transition-colors ${
                p.highlight ? "border-primary bg-accent" : "hover:bg-muted"
              }`}
            >
              {p.highlight && (
                <span className="text-[9px] font-bold uppercase text-primary">Popular</span>
              )}
              <p className="font-serif font-bold text-sm">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.price}/mês</p>
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate("/#planos")}
          className="w-full rounded-lg bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity mb-3"
        >
          Ver todos os planos
        </button>
      </div>
    </div>
  );
}

/* ── Trial Sidebar ── */
function TrialSidebar({ guest, used }: { guest: GuestData; used: number }) {
  const navigate = useNavigate();
  const pct = Math.min((used / TRIAL_LIMIT) * 100, 100);
  const color = used >= TRIAL_LIMIT ? "bg-destructive" : used >= TRIAL_LIMIT - 1 ? "bg-amber-400" : "bg-primary";

  return (
    <aside className="w-[220px] shrink-0 h-screen flex flex-col bg-card border-r">
      {/* Logo */}
      <div className="px-4 pt-5 pb-3">
        <h1 className="font-serif text-lg font-bold tracking-tight">
          Imob<span className="text-primary">Sul</span>
        </h1>
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Intelligence</p>
      </div>

      {/* User card */}
      <div className="mx-3 p-3 rounded-xl border bg-background space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-sm font-bold">
            {guest.first_name[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{guest.first_name}</p>
            <span className="inline-block rounded-pill px-2.5 py-0.5 text-xs font-semibold bg-muted text-muted-foreground">
              Trial
            </span>
          </div>
        </div>
        {/* Usage bar */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>{used}/{TRIAL_LIMIT} perguntas</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Upgrade CTA */}
      <div className="px-3 mt-3 space-y-2">
        <button
          onClick={() => navigate("/register?plan=pro")}
          className="w-full flex items-center gap-2 justify-center rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 transition-all hover:shadow-md"
        >
          <Crown size={16} />
          Fazer upgrade
        </button>
        <button
          onClick={() => navigate("/#planos")}
          className="w-full flex items-center gap-2 justify-center rounded-xl border border-primary text-primary py-2 text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          Ver Planos
        </button>
      </div>

      {/* Empty sessions placeholder */}
      <div className="flex-1 overflow-y-auto mt-3 px-2">
        <p className="text-xs text-muted-foreground text-center py-4">Histórico disponível nos planos pagos</p>
      </div>

      {/* Footer */}
      <div className="border-t px-3 py-3 space-y-0.5">
        <FAQDialog />
        <button
          onClick={() => navigate("/register")}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-primary px-2 py-1.5 rounded-lg hover:bg-accent transition-colors"
        >
          <Crown size={14} /> Criar conta
        </button>
      </div>
    </aside>
  );
}

/* ── Main Page ── */
export default function TrialPage() {
  const navigate = useNavigate();
  const [guest, setGuest] = useState<GuestData | null>(null);
  const [questionsUsed, setQuestionsUsed] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState("geral");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [indicators, setIndicators] = useState<MarketItem[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Init
  useEffect(() => {
    const raw = localStorage.getItem("imobsul_guest");
    if (!raw) {
      navigate("/");
      return;
    }
    const parsed: GuestData = JSON.parse(raw);
    setGuest(parsed);
    setQuestionsUsed(parsed.questions_used || 0);
    if (parsed.questions_used >= TRIAL_LIMIT) setShowUpgrade(true);

    // Load indicators
    (async () => {
      const { data } = await supabase
        .from("market_data")
        .select("label, value, trend")
        .eq("category", "indicadores");
      if (data) setIndicators(data);
    })();
  }, [navigate]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride || input).trim();
    if (!text || sending || !guest) return;

    if (questionsUsed >= TRIAL_LIMIT) {
      setShowUpgrade(true);
      return;
    }

    setInput("");
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    const context = [...messages.slice(-4), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await fetch(PROCESS_MESSAGE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          message: text,
          profile: selectedProfile,
          is_trial: true,
          guest_id: guest.guest_id,
          session_id: guest.guest_id,
          context,
        }),
      });

      if (res.status === 429) {
        setShowUpgrade(true);
        setSending(false);
        return;
      }

      const data = await res.json();
      const assistantText = data?.message || "Sem resposta.";
      setMessages((prev) => [...prev, { role: "assistant", content: assistantText }]);

      // Increment via server-side RPC
      try {
        const { data: rpcResult } = await supabase.rpc("increment_trial_questions", {
          p_guest_id: guest.guest_id,
        });
        const result = rpcResult as { success: boolean; used?: number; limit?: number } | null;
        const newUsed = result?.used ?? (questionsUsed + 1);

        // Update localStorage
        const updatedGuest = { ...guest, questions_used: newUsed };
        localStorage.setItem("imobsul_guest", JSON.stringify(updatedGuest));
        setQuestionsUsed(newUsed);
        setGuest(updatedGuest);

        if (newUsed >= TRIAL_LIMIT) setShowUpgrade(true);
      } catch (err) {
        console.error("Error incrementing trial questions:", err);
      }
    } catch (err) {
      console.error("Webhook error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Erro ao processar. Tente novamente." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClearConversation = () => {
    setMessages([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!guest) return null;

  const used = questionsUsed;
  const firstName = guest.first_name;

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      {/* SIDEBAR */}
      <TrialSidebar guest={guest} used={used} />

      {/* CHAT COLUMN */}
      <div className="flex-1 flex flex-col min-w-0 h-screen relative">
        {/* Header */}
        <div className="px-6 pt-5 pb-3 border-b bg-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold">
                {getGreeting()}, {firstName}!
              </h2>
              <p className="text-xs text-muted-foreground capitalize">{getDateStr()}</p>
            </div>
            <span className="rounded-full bg-accent text-accent-foreground text-xs font-medium px-3 py-1">
              Trial — {TRIAL_LIMIT - used} restantes
            </span>
          </div>
          {/* Profile chips */}
          <div className="flex gap-2 mt-3 flex-wrap">
            {PROFILES.map((p) => (
              <button
                key={p}
                onClick={() => setSelectedProfile(p.toLowerCase())}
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
          {messages.length === 0 && (
            <SuggestionCards onSelect={(q) => handleSend(q)} selectedProfile="geral" />
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-lg px-4 py-3 text-sm shadow-sm ${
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
              <div className="bg-card border rounded-lg px-4 py-3 shadow-sm flex gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-1" />
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-2" />
                <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-3" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t bg-card px-6 py-3">
          <div className="flex gap-2 items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                used >= TRIAL_LIMIT
                  ? "Limite atingido — crie uma conta para continuar"
                  : "Pergunte sobre o mercado imobiliário..."
              }
              disabled={used >= TRIAL_LIMIT}
              rows={1}
              className="flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary max-h-28 disabled:opacity-50"
            />
            <button
              onClick={() => handleSend()}
              disabled={sending || !input.trim() || used >= TRIAL_LIMIT}
              className="shrink-0 rounded-lg bg-primary text-primary-foreground p-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Send size={18} />
            </button>
          </div>
          {messages.length > 0 && (
            <button
              onClick={handleClearConversation}
              className="flex items-center justify-center gap-1.5 mx-auto mt-2 text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 size={13} />
              Limpar conversa
            </button>
          )}
        </div>

        {showUpgrade && <UpgradeOverlay />}
      </div>

      {/* MARKET PANEL */}
      <aside className="w-[300px] shrink-0 border-l bg-card flex flex-col overflow-y-auto hidden md:flex">
        <div className="border-b py-3 px-4">
          <h3 className="text-sm font-semibold">Mercado</h3>
        </div>
        <div className="flex-1 p-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Indicadores do Setor
              </h4>
              <span className="w-2 h-2 rounded-full bg-primary live-dot" />
            </div>
            <div className="space-y-2">
              {indicators.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b last:border-0">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-mono font-medium ${trendColor(item.trend)}`}>
                      {item.value}
                    </span>
                    <TrendIcon trend={item.trend} />
                  </div>
                </div>
              ))}
              {indicators.length === 0 && (
                <p className="text-xs text-muted-foreground">Carregando...</p>
              )}
            </div>
          </div>

          {/* Lock card */}
          <div className="rounded-lg bg-accent border border-primary/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lock size={14} className="text-primary" />
              <span className="text-xs font-semibold">
                Ranking de Cidades e Taxas de Crédito
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              disponíveis a partir do plano Pro
            </p>
            <button
              onClick={() => navigate("/register?plan=pro")}
              className="w-full rounded-lg border border-primary text-primary text-xs font-semibold py-2 hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Fazer upgrade → Pro
            </button>
          </div>
        </div>

        <div className="border-t px-4 py-2">
          <p className="text-[10px] text-muted-foreground text-center">
            CBIC · FipeZAP · ABECIP · Fev/2026
          </p>
        </div>
      </aside>
    </div>
  );
}
