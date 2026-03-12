import { useMemo } from 'react';

interface MarketItem {
  id: string;
  key: string;
  label: string;
  value: string;
  trend: string | null;
  source: string | null;
  category: string;
}

interface TabCidadesProps {
  data: MarketItem[];
}

const MEDIA_BRASIL = 6.12;
const INFLACAO_IPCA = 4.31;

const STATE_GROUPS = [
  {
    label: '🟢 Santa Catarina',
    keys: ['bal_camboriu', 'blumenau', 'florianopolis', 'itajai', 'itapema', 'joinville', 'sao_jose_sc'],
  },
  {
    label: '🔵 Paraná',
    keys: ['curitiba', 'londrina', 'sao_jose_pinhais'],
  },
  {
    label: '🔴 Rio Grande do Sul',
    keys: ['canoas', 'caxias_do_sul', 'novo_hamburgo', 'pelotas', 'porto_alegre', 'santa_maria', 'sao_leopoldo'],
  },
];

function parseNum(value: string): number {
  return parseFloat(value.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0;
}

function barColor(val: number): string {
  if (val > 8) return 'bg-emerald-600';
  if (val >= MEDIA_BRASIL) return 'bg-emerald-400';
  if (val >= INFLACAO_IPCA) return 'bg-amber-400';
  return 'bg-orange-500';
}

function valueColor(val: number): string {
  if (val > 8) return 'text-emerald-600';
  if (val >= MEDIA_BRASIL) return 'text-emerald-500';
  if (val >= INFLACAO_IPCA) return 'text-amber-500';
  return 'text-orange-500';
}

export default function TabCidades({ data }: TabCidadesProps) {
  const cidades = data.filter(d => d.category === 'cidades');
  const maxVal = useMemo(() => Math.max(...cidades.map(c => parseNum(c.value)), 1), [cidades]);

  const grouped = useMemo(() => {
    return STATE_GROUPS.map(group => {
      const items = group.keys
        .map(key => cidades.find(c => c.key === key))
        .filter(Boolean) as MarketItem[];
      // Sort descending by value
      items.sort((a, b) => parseNum(b.value) - parseNum(a.value));
      return { ...group, items };
    });
  }, [cidades]);

  if (cidades.length === 0) {
    return <p className="text-xs text-muted-foreground">Sem dados</p>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-sm font-semibold">Valorização 12 meses (jan/2026)</h3>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Variação acumulada nos últimos 12 meses — Fonte: FipeZAP
        </p>
      </div>

      {/* Reference pills */}
      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex items-center rounded-full bg-muted text-muted-foreground text-[10px] font-medium px-2.5 py-1">
          📊 Média Brasil: +{MEDIA_BRASIL.toFixed(2).replace('.', ',')}%
        </span>
        <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-700 text-[10px] font-medium px-2.5 py-1">
          📈 Inflação (IPCA): +{INFLACAO_IPCA.toFixed(2).replace('.', ',')}%
        </span>
      </div>

      {/* Grouped by state */}
      {grouped.map(group => (
        <div key={group.label}>
          <p className="text-xs font-semibold mb-2">{group.label}</p>
          <div className="space-y-2.5">
            {group.items.map(item => {
              const numVal = parseNum(item.value);
              const pct = (numVal / maxVal) * 100;
              return (
                <div key={item.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{item.label}</span>
                    <span className={`font-mono font-semibold ${valueColor(numVal)}`}>
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${barColor(numVal)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {group.items.length === 0 && (
              <p className="text-[10px] text-muted-foreground">Sem dados para este estado</p>
            )}
          </div>
        </div>
      ))}

      {/* Footer */}
      <p className="text-[11px] text-muted-foreground pt-2 border-t">
        Fonte: FipeZAP Informe Janeiro/2026 • Atualizado mensalmente
      </p>
    </div>
  );
}
