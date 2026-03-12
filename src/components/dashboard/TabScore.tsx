import { useState, useEffect } from 'react';
import { TrendingUp, Building2, CreditCard, ChevronDown, ChevronUp, Zap, Info } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface MarketItem {
  id: string;
  key: string;
  label: string;
  value: string;
  trend: string | null;
  source: string | null;
  category: string;
  updated_at?: string | null;
}

interface TabScoreProps {
  data: MarketItem[];
  isLocked?: boolean;
}

const WEEKLY_DATA = [
  { week: 'Sem 6', value: 52 },
  { week: 'Sem 7', value: 55 },
  { week: 'Sem 8', value: 57 },
  { week: 'Sem 9', value: 59 },
];

const COMPOSITION = [
  { key: 'score_macro', label: 'Cenário Macro', icon: TrendingUp, description: 'Indicadores macroeconômicos como Selic, IPCA e PIB.' },
  { key: 'score_cidades', label: 'Valorização', icon: Building2, description: 'Valorização imobiliária nas principais cidades do Sul.' },
  { key: 'score_credito', label: 'Crédito', icon: CreditCard, description: 'Condições de financiamento e taxas bancárias.' },
];

function getTrendIcon(trend: string | null) {
  if (trend === 'up') return <span className="text-primary">↗</span>;
  if (trend === 'down') return <span className="text-destructive">↘</span>;
  return <span className="text-muted-foreground">→</span>;
}

function getBadge(score: number) {
  if (score >= 80) return { label: 'Mercado Aquecido', color: 'bg-primary/10 text-primary' };
  if (score >= 60) return { label: 'Bom Momento', color: 'bg-green-100 text-green-700' };
  if (score >= 40) return { label: 'Momento Moderado', color: 'bg-amber-50 text-amber-700 border border-amber-200' };
  return { label: 'Mercado Retraído', color: 'bg-destructive/10 text-destructive' };
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export default function TabScore({ data, isLocked }: TabScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [openItem, setOpenItem] = useState<string | null>(null);

  const scoreItem = data.find(d => d.key === 'score_final');
  const scoreValue = scoreItem ? parseInt(scoreItem.value) || 0 : 0;
  const badge = getBadge(scoreValue);

  const analiseItem = data.find(d => d.key === 'score_analise');

  useEffect(() => {
    let frame: number;
    let start: number | null = null;
    const duration = 800;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setAnimatedScore(Math.round(progress * scoreValue));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [scoreValue]);

  const maxBar = Math.max(...WEEKLY_DATA.map(d => d.value), 1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold">Score ImobSul</span>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="text-muted-foreground hover:text-foreground transition-colors" aria-label="O que é o Score ImobSul">
                  <Info size={14} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[280px] text-xs leading-relaxed">
                O Score ImobSul é uma nota de 0 a 100 que resume a saúde do mercado imobiliário no Sul do Brasil, combinando crédito, preços, construção, demanda e macroeconomia. Atualizado mensalmente com dados do Banco Central, CBIC, FipeZAP e IBGE.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <span className="w-2 h-2 rounded-full bg-primary live-dot" />
        </div>
        <span className="text-[10px] text-muted-foreground">Sem 9 · Mar/2026</span>
      </div>

      {/* Score principal */}
      <div className="rounded-xl bg-primary/5 border border-primary/20 p-5 text-center">
        <p className="text-primary leading-none" style={{ fontSize: 56, fontWeight: 800 }}>
          {animatedScore}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5">/100</p>
        <div className="mt-4">
          <Progress value={animatedScore} className="h-2" />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
            <span>Retraído</span>
            <span>Moderado</span>
            <span>Bom</span>
            <span>Aquecido</span>
          </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${badge.color}`}>
            <Zap size={12} />
            {badge.label}
          </span>
        </div>
      </div>

      {/* Composição */}
      <div>
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Composição</h3>
        <div className="space-y-2">
          {COMPOSITION.map(comp => {
            const item = data.find(d => d.key === comp.key);
            const val = item ? parseInt(item.value) || 0 : 0;
            const isOpen = openItem === comp.key;
            const Icon = comp.icon;
            return (
              <Collapsible key={comp.key} open={isOpen} onOpenChange={() => setOpenItem(isOpen ? null : comp.key)}>
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/50 transition-colors cursor-pointer shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <Icon size={15} className="text-muted-foreground" />
                      </div>
                      <span className="text-xs font-medium">{comp.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(item?.trend || null)}
                      <span className="text-sm font-mono font-semibold text-primary">{val}</span>
                      {isOpen ? <ChevronUp size={12} className="text-muted-foreground" /> : <ChevronDown size={12} className="text-muted-foreground" />}
                    </div>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="px-3 pb-2 pt-2 space-y-2">
                    <Progress value={val} className="h-1.5" />
                    <p className="text-[11px] text-muted-foreground">{comp.description}</p>
                    {item?.trend && (
                      <p className="text-[11px] text-muted-foreground italic">
                        Tendência: {item.trend === 'up' ? '↑ Alta' : item.trend === 'down' ? '↓ Baixa' : '→ Estável'}
                      </p>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </div>

      {/* Evolução Semanal */}
      <div>
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Evolução Semanal</h3>
        <div className="rounded-xl border bg-card p-3 shadow-sm">
          <div className="flex items-end gap-2" style={{ height: 80 }}>
            {WEEKLY_DATA.map((d, i) => {
              const isLast = i === WEEKLY_DATA.length - 1;
              const barHeight = (d.value / maxBar) * 100;
              return (
                <div key={d.week} className="flex-1 flex flex-col items-center gap-1">
                  <span className={`text-[10px] font-mono font-semibold ${isLast ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {d.value}
                  </span>
                  <div className="w-full flex flex-col justify-end" style={{ height: 50 }}>
                    <div
                      className={`w-full rounded-t-md transition-all ${isLast ? 'bg-primary' : 'bg-muted-foreground/20'}`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{d.week}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Análise IA */}
      <div className="pt-2 border-t">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-sm">🤖</span>
          <h3 className="text-sm font-semibold">Análise da Semana</h3>
          <span className="w-2 h-2 rounded-full bg-primary live-dot" />
        </div>
        {isLocked ? (
          <div className="relative">
            <div className="filter blur-sm opacity-40 pointer-events-none">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  O mercado imobiliário do sul apresenta sinais moderados de aquecimento. A taxa Selic mantém tendência de estabilidade...
                </p>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[11px] font-semibold text-muted-foreground bg-card/80 px-3 py-1 rounded-full border">
                Disponível no plano Pro
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-lg bg-muted/30 p-3 overflow-y-auto" style={{ maxHeight: 120 }}>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {analiseItem?.value || 'Análise não disponível no momento.'}
              </p>
            </div>
            {analiseItem?.updated_at && (
              <p className="text-[10px] text-muted-foreground mt-1.5">
                Atualizado em {formatDate(analiseItem.updated_at)}
              </p>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="pt-2 border-t">
        <p className="text-[10px] text-muted-foreground text-center">BCB · IBGE · FipeZAP · ImobSul</p>
      </div>
    </div>
  );
}
