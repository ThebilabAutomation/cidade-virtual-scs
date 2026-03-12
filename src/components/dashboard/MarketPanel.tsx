import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Lock, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import TabScore from './TabScore';
import TabCidades from './TabCidades';
import TabCidadesPerfil from './TabCidadesPerfil';

interface MarketItem {
  id: string;
  key: string;
  label: string;
  value: string;
  trend: string | null;
  source: string | null;
  category: string;
}

interface MarketPanelProps {
  plan: string;
}

const TABS = [
  { id: 'mercado', label: 'Mercado' },
  { id: 'cidades', label: 'Cidades' },
  { id: 'credito', label: 'Crédito' },
  { id: 'score', label: 'Score' },
];

function TrendIcon({ trend }: { trend: string | null }) {
  if (trend === 'up') return <TrendingUp size={14} className="text-primary" />;
  if (trend === 'down') return <TrendingDown size={14} className="text-destructive" />;
  return <Minus size={14} className="text-muted-foreground" />;
}

function trendColor(trend: string | null) {
  if (trend === 'up') return 'text-primary';
  if (trend === 'down') return 'text-destructive';
  return 'text-muted-foreground';
}

function AlertCard({ item }: { item: MarketItem }) {
  const styles: Record<string, string> = {
    up: 'bg-primary/5 border-l-primary',
    down: 'bg-destructive/5 border-l-destructive',
    neutral: 'bg-blue-50 border-l-blue-400',
  };
  const s = styles[item.trend || 'neutral'] || styles.neutral;
  return (
    <div className={`rounded-lg border-l-4 p-3 text-sm ${s}`}>
      <p className="font-medium text-foreground">{item.label}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{item.value}</p>
    </div>
  );
}

export default function MarketPanel({ plan }: MarketPanelProps) {
  const [tab, setTab] = useState('mercado');
  const [data, setData] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const isFullyLocked = plan === 'gold';
  const isTrialOrGold = plan === 'trial' || plan === 'gold';

  useEffect(() => {
    if (isFullyLocked) { setLoading(false); return; }
    (async () => {
      setLoading(true);
      // Trial users only get indicadores category
      if (plan === 'trial') {
        const { data: items } = await supabase.from('market_data').select('*').eq('category', 'indicadores');
        if (items) setData(items);
      } else {
        const { data: items } = await supabase.from('market_data').select('*');
        if (items) setData(items);
      }
      setLoading(false);
    })();
  }, [isFullyLocked, plan]);

  const byCategory = (cat: string) => data.filter(d => d.category === cat);

  if (isFullyLocked) {
    return (
      <aside className="w-[360px] shrink-0 h-screen border-l bg-card flex items-center justify-center">
        <div className="text-center px-6">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
            <Lock size={20} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-semibold">Painel de Mercado</p>
          <p className="text-xs text-muted-foreground mt-1">Disponível no plano Pro</p>
        </div>
      </aside>
    );
  }

  const indicadores = byCategory('indicadores');
  const alertas = byCategory('alertas');
  const cidades = byCategory('cidades');
  const credito = byCategory('credito');

  // Find max value for city progress bars
  const maxCityVal = Math.max(...cidades.map(c => parseFloat(c.value.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0), 1);

  return (
    <aside className="w-[360px] shrink-0 h-screen border-l bg-card flex flex-col">
      {/* Tabs */}
      <div className="flex border-b">
        {TABS.map(t => {
          const locked = isTrialOrGold && t.id !== 'mercado';
          return (
            <button
              key={t.id}
              onClick={() => {
                if (locked) {
                  setTab(t.id); // allow switching to show locked message
                } else {
                  setTab(t.id);
                }
              }}
              className={`flex-1 py-3 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label}
              {locked && <Lock size={10} className="inline ml-1 -mt-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading && <p className="text-xs text-muted-foreground text-center py-8">Carregando...</p>}

        {!loading && tab === 'mercado' && (
          <>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-semibold">Indicadores do Setor</h3>
                <span className="w-2 h-2 rounded-full bg-primary live-dot" />
              </div>
              <div className="space-y-2">
                {indicadores.map(item => (
                  <div key={item.id} className="flex items-center justify-between py-1.5 border-b last:border-0">
                    <span className="text-xs text-muted-foreground">{item.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-mono font-medium ${trendColor(item.trend)}`}>{item.value}</span>
                      <TrendIcon trend={item.trend} />
                    </div>
                  </div>
                ))}
                {indicadores.length === 0 && <p className="text-xs text-muted-foreground">Sem dados</p>}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-3">Alertas do Setor</h3>
              <div className="space-y-2">
                {alertas.map(item => <AlertCard key={item.id} item={item} />)}
                {alertas.length === 0 && <p className="text-xs text-muted-foreground">Sem alertas</p>}
              </div>
            </div>
          </>
        )}

        {!loading && isTrialOrGold && (tab === 'cidades' || tab === 'credito') && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Lock size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold">Conteúdo exclusivo</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Disponível a partir do plano Pro</p>
            <a
              href="/register?plan=pro"
              className="rounded-lg border border-primary text-primary text-xs font-semibold px-4 py-2 hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Fazer upgrade → Pro
            </a>
          </div>
        )}

        {!loading && isTrialOrGold && tab === 'score' && (
          <div className="relative">
            <div className="filter blur-sm opacity-30 pointer-events-none">
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-5 text-center">
                <p className="text-primary leading-none" style={{ fontSize: 56, fontWeight: 800 }}>59</p>
                <p className="text-sm text-muted-foreground mt-0.5">/100</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent from-[28%] to-card" />
            <div className="flex flex-col items-center py-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Lock size={20} className="text-primary" />
              </div>
              <p className="text-sm font-semibold">Score ImobSul</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Acompanhe o termômetro do mercado imobiliário em tempo real
              </p>
              <a
                href="/register?plan=pro"
                className="rounded-lg bg-primary text-primary-foreground text-xs font-semibold px-4 py-2 hover:bg-primary/90 transition-colors"
              >
                Desbloquear Score → Plano Pro
              </a>
              <p className="text-[10px] text-muted-foreground mt-2">Disponível nos planos Pro e Premium</p>
            </div>
          </div>
        )}

        {!loading && !isTrialOrGold && tab === 'score' && (
          <TabScore data={data} isLocked={false} />
        )}

        {!loading && !isTrialOrGold && tab === 'cidades' && (
          <>
            <TabCidades data={data} />
            <TabCidadesPerfil />
          </>
        )}

        {!loading && !isTrialOrGold && tab === 'credito' && (
          <div>
            <h3 className="text-sm font-semibold mb-3">Taxas SFH — Fev/2026</h3>
            <div className="space-y-2">
              {credito.map((item, i) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">{item.label}</span>
                    {i === 0 && (
                      <span className="rounded-pill bg-primary/10 text-primary text-[10px] font-semibold px-2 py-0.5">
                        Melhor taxa
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-primary font-medium">{item.value}</span>
                </div>
              ))}
              {credito.length === 0 && <p className="text-xs text-muted-foreground">Sem dados</p>}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-2">
        <p className="text-[10px] text-muted-foreground text-center">CBIC · FipeZAP · ABECIP · Fev/2026</p>
      </div>
    </aside>
  );
}
