import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import TrialModal from "@/components/landing/TrialModal";
import { TrendingUp, TrendingDown, Minus, Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface MarketItem {
  label: string;
  value: string;
  trend: string | null;
}

function TrendPill({ item }: { item: MarketItem }) {
  const color =
    item.trend === "up"
      ? "text-primary"
      : item.trend === "down"
      ? "text-destructive"
      : "text-muted-foreground";
  const Icon =
    item.trend === "up" ? TrendingUp : item.trend === "down" ? TrendingDown : Minus;
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
      <span className="text-xs text-muted-foreground">{item.label}</span>
      <span className={`text-xs font-mono font-semibold ${color}`}>{item.value}</span>
      <Icon size={12} className={color} />
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [trialOpen, setTrialOpen] = useState(false);
  const [indicators, setIndicators] = useState<MarketItem[]>([]);

  // Newsletter
  const [nlEmail, setNlEmail] = useState("");
  const [nlConsent, setNlConsent] = useState(false);
  const [nlStatus, setNlStatus] = useState<"idle" | "sending" | "done" | "duplicate">("idle");

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("market_data")
        .select("label, value, trend")
        .eq("category", "indicadores");
      if (data) setIndicators(data);
    })();
  }, []);

  const scrollToPlanos = () => {
    document.getElementById("planos")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlEmail.trim() || !nlConsent) return;
    setNlStatus("sending");
    try {
      const { error } = await supabase
        .from("newsletter_leads")
        .insert({ email: nlEmail.trim().toLowerCase(), consent_marketing: true, source: "landing_page" });
      if (error?.code === "23505") {
        setNlStatus("duplicate");
      } else if (error) {
        console.error("Newsletter error:", error.message);
        setNlStatus("idle");
      } else {
        setNlStatus("done");
      }
    } catch (err) {
      console.error("Newsletter unexpected error:", err);
      setNlStatus("idle");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-14">
          <div className="flex items-center gap-6">
            <div>
              <span className="font-serif text-lg font-bold tracking-tight">
                Imob<span className="text-primary">Sul</span>
              </span>
              <span className="text-[10px] text-muted-foreground tracking-widest uppercase ml-1.5">
                Intelligence
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Produto
              </button>
              <button onClick={scrollToPlanos} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Planos
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/login")} className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 transition-colors">
              Entrar
            </button>
            <button onClick={() => setTrialOpen(true)} className="rounded-lg bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 hover:opacity-90 transition-opacity">
              Testar grátis
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="bg-secondary py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block rounded-full bg-accent text-accent-foreground text-xs font-medium px-4 py-1.5 mb-6">
            Especialista no Sul do Brasil 🌿
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight mb-4">
            Inteligência de Mercado Imobiliário para o Sul do Brasil
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Análises com dados CBIC, FipeZAP e BCB para corretores, engenheiros,
            incorporadores e investidores de RS, SC e PR.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => setTrialOpen(true)} className="rounded-lg bg-primary text-primary-foreground text-sm font-semibold px-6 py-3 hover:opacity-90 transition-opacity">
              Testar grátis — 5 perguntas
            </button>
            <button onClick={scrollToPlanos} className="rounded-lg border text-sm font-semibold px-6 py-3 hover:bg-muted transition-colors">
              Ver planos
            </button>
          </div>
        </div>
      </section>

      {/* INDICADORES */}
      {indicators.length > 0 && (
        <section className="bg-card border-b py-8 px-6">
          <div className="max-w-5xl mx-auto">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4 text-center">
              Indicadores do Setor — ao vivo
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {indicators.map((item, i) => (
                <TrendPill key={i} item={item} />
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-4 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary live-dot" />
              Atualizado automaticamente · Fonte: BCB · CBIC · Fev/2026
            </p>
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: "🧠",
              title: "Analista AI Especializado",
              text: "Respostas baseadas em CBIC, FipeZAP e SECOVI, contextualizadas para corretores, engenheiros e incorporadores",
            },
            {
              icon: "📊",
              title: "Painel de Mercado em Tempo Real",
              text: "Indicadores macroeconômicos, ranking de valorização por cidade e taxas SFH atualizados diariamente",
            },
            {
              icon: "📍",
              title: "Foco no Sul do Brasil",
              text: "RS, SC e PR: Porto Alegre, Curitiba, Florianópolis, Balneário Camboriú, Joinville, Londrina e Maringá",
            },
          ].map((f, i) => (
            <div key={i} className="rounded-lg border bg-card p-6 shadow-sm">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-serif font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="bg-secondary py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-serif text-3xl font-bold text-center mb-10">
            Escolha seu plano
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                name: "Gold",
                price: "R$97",
                slug: "gold",
                highlight: false,
                features: [
                  "50 perguntas/mês",
                  "Dados nacionais CBIC",
                  "Histórico de conversas",
                  "Suporte por email",
                ],
              },
              {
                name: "Pro",
                price: "R$197",
                slug: "pro",
                highlight: true,
                features: [
                  "200 perguntas/mês",
                  "Dados regionais Sul (RS/SC/PR)",
                  "Painel Mercado + Cidades + Crédito",
                  "Suporte em até 4h",
                ],
              },
              {
                name: "Premium",
                price: "R$397",
                slug: "premium",
                highlight: false,
                features: [
                  "Perguntas ilimitadas",
                  "Tudo do Pro",
                  "Suporte WhatsApp prioritário",
                  "Acesso via API",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.slug}
                className={`rounded-lg border bg-card p-6 flex flex-col relative ${
                  plan.highlight ? "border-primary shadow-md" : "shadow-sm"
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wide px-3 py-1 rounded-full">
                    Mais Popular
                  </span>
                )}
                <h3 className="font-serif text-xl font-bold">{plan.name}</h3>
                <p className="text-2xl font-bold mt-2">
                  {plan.price}
                  <span className="text-sm font-normal text-muted-foreground">/mês</span>
                </p>
                <ul className="mt-4 space-y-2 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 size={14} className="text-primary mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate(`/register?plan=${plan.slug}`)}
                  className={`mt-6 w-full rounded-lg py-2.5 text-sm font-semibold transition-opacity ${
                    plan.highlight
                      ? "bg-primary text-primary-foreground hover:opacity-90"
                      : "border hover:bg-muted"
                  }`}
                >
                  Começar com {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-[hsl(220,20%,7%)] text-white py-16 px-6">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="font-serif text-2xl font-bold mb-2">
            Receba o Pulso do Mercado toda semana
          </h2>
          <p className="text-sm text-gray-400 mb-6">
            Indicadores CBIC, FipeZAP e alertas do setor diretamente no seu email. Gratuito.
          </p>
          {nlStatus === "done" ? (
            <p className="text-sm text-primary font-medium">
              Cadastrado! Você receberá nossa próxima newsletter 📬
            </p>
          ) : (
            <form onSubmit={handleNewsletter} className="space-y-3">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={nlEmail}
                  onChange={(e) => setNlEmail(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                />
                <button
                  type="submit"
                  disabled={!nlConsent || nlStatus === "sending"}
                  className="shrink-0 rounded-lg bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  {nlStatus === "sending" ? <Loader2 size={16} className="animate-spin" /> : "Quero receber"}
                </button>
              </div>
              <div className="flex items-start gap-2 justify-center">
                <Checkbox
                  id="nl-consent"
                  checked={nlConsent}
                  onCheckedChange={(v) => setNlConsent(v === true)}
                  className="border-white/30 data-[state=checked]:bg-primary"
                />
                <Label htmlFor="nl-consent" className="text-xs text-gray-400 text-left cursor-pointer">
                  Li e aceito os{" "}
                  <a href="/termos" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-200">Termos de Uso</a>
                  {" "}e a{" "}
                  <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-200">Política de Privacidade</a>
                </Label>
              </div>
              {nlStatus === "duplicate" && (
                <p className="text-xs text-amber-400">Este email já está cadastrado.</p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[hsl(220,20%,7%)] border-t border-white/10 py-6 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">© 2026 ImobSul Intelligence · Sul do Brasil</p>
          <div className="flex gap-4">
            <a href="/termos" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">Termos de Uso</a>
            <a href="/privacidade" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">Política de Privacidade</a>
          </div>
        </div>
      </footer>

      <TrialModal open={trialOpen} onOpenChange={setTrialOpen} />
    </div>
  );
}
