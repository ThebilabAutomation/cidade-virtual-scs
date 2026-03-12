import { useEffect, useRef, useState } from 'react';
import { Send, Square, Globe } from 'lucide-react';
import { User } from '@supabase/supabase-js';

const WEBHOOK_URL = 'https://prod.thebilabautomation.com.br/webhook/cidade-virtual';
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

interface Props {
  user: User;
  profile: Profile;
}

export default function CidadeVirtualChat({ user, profile }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Olá! Estou conectado aos dados de Santa Cruz do Sul. Posso responder perguntas sobre preços, bairros, yield e oportunidades. O que você quer analisar?',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sessão persistente por montagem do componente
  const sessionId = useRef<string>(crypto.randomUUID());

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride || input).trim();
    if (!text || sending) return;
    setInput('');

    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          session_id: sessionId.current,
          user_id: user.id,
          user_name: profile.full_name || 'Usuário',
          plan: profile.plan || 'gold',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data?.message || 'Sem resposta. Tente novamente.' },
      ]);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) => [...prev, { role: 'assistant', content: 'A resposta demorou demais. Tente novamente.' }]);
        return;
      }
      console.error('CidadeVirtual chat error:', err);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Erro ao processar. Tente novamente.' }]);
    } finally {
      abortRef.current = null;
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestions = [
    'Qual bairro tem melhor yield?',
    'Apartamentos até R$ 400k no Centro',
    'Compare Higienópolis e Santo Inácio',
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b bg-card">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <Globe size={14} className="text-primary" /> Analista de Mercado
        </h3>
        <p className="text-[11px] text-muted-foreground">Pergunte sobre os dados do mapa</p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] rounded-lg px-3 py-2.5 text-xs shadow-soft ${
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border text-foreground'
              }`}
              dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, '<br/>') }}
            />
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-card border rounded-lg px-3 py-2.5 shadow-soft flex gap-1">
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground typing-dot-3" />
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="text-[11px] px-2.5 py-1 rounded-full border text-muted-foreground hover:border-primary/30 hover:text-foreground transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t bg-card px-4 py-2.5">
        <div className="flex gap-2 items-end">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte sobre os dados do mapa..."
            className="flex-1 rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {sending ? (
            <button
              onClick={handleCancel}
              className="shrink-0 rounded-lg bg-destructive text-destructive-foreground p-2 hover:opacity-90 transition-opacity"
            >
              <Square size={14} />
            </button>
          ) : (
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className="shrink-0 rounded-lg bg-primary text-primary-foreground p-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Send size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
