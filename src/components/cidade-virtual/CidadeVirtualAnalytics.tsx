import { TrendingUp } from 'lucide-react';
import type { BairroStats } from '@/pages/CidadeVirtual';

function formatCurrency(value: number | null): string {
  if (!value) return '—';
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}k`;
  return `R$ ${value.toFixed(0)}`;
}

function yieldBadge(yieldPct: number | null) {
  if (!yieldPct) return <span className="text-muted-foreground">—</span>;
  const val = yieldPct.toFixed(1);
  if (yieldPct >= 8) return <span className="text-xs font-bold text-emerald-600">{val}%</span>;
  if (yieldPct >= 5) return <span className="text-xs font-bold text-amber-600">{val}%</span>;
  return <span className="text-xs font-bold text-orange-600">{val}%</span>;
}

interface Props {
  bairrosStats: BairroStats[];
  onBairroClick: (b: BairroStats) => void;
}

export default function CidadeVirtualAnalytics({ bairrosStats, onBairroClick }: Props) {
  const top5 = bairrosStats
    .filter((b) => b.yield_bruto_pct && b.yield_bruto_pct > 0)
    .slice(0, 5);

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Yield ranking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-xl p-4 bg-card">
          <h3 className="text-xs font-semibold flex items-center gap-1.5 mb-3">
            <TrendingUp size={14} className="text-primary" /> YIELD POR BAIRRO
          </h3>
          <div className="space-y-2">
            {top5.map((b, i) => (
              <button
                key={b.bairro}
                onClick={() => onBairroClick(b)}
                className="w-full flex items-center justify-between text-sm hover:bg-muted px-2 py-1.5 rounded-lg transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground text-xs w-4">{i + 1}</span>
                  <span className="font-medium">{b.bairro}</span>
                </span>
                {yieldBadge(b.yield_bruto_pct)}
              </button>
            ))}
          </div>
        </div>

        {/* Comparative table */}
        <div className="border rounded-xl p-4 bg-card overflow-x-auto">
          <h3 className="text-xs font-semibold flex items-center gap-1.5 mb-3">
            📊 COMPARATIVO DE BAIRROS
          </h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted-foreground border-b">
                <th className="text-left py-1.5 font-medium">Bairro</th>
                <th className="text-right py-1.5 font-medium">Imóveis</th>
                <th className="text-right py-1.5 font-medium">Med. Venda</th>
                <th className="text-right py-1.5 font-medium">Aluguel Médio</th>
                <th className="text-right py-1.5 font-medium">Preço/m²</th>
                <th className="text-right py-1.5 font-medium">Yield</th>
              </tr>
            </thead>
            <tbody>
              {bairrosStats.filter((b) => b.total_imoveis && b.total_imoveis > 0).slice(0, 10).map((b) => (
                <tr
                  key={b.bairro}
                  onClick={() => onBairroClick(b)}
                  className="border-b border-border/50 hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <td className="py-1.5 font-medium">{b.bairro}</td>
                  <td className="text-right font-mono">{b.total_imoveis}</td>
                  <td className="text-right font-mono">{formatCurrency(b.venda_mediana)}</td>
                  <td className="text-right font-mono">{formatCurrency(b.aluguel_media)}</td>
                  <td className="text-right font-mono">{formatCurrency(b.preco_m2_medio)}</td>
                  <td className="text-right">{yieldBadge(b.yield_bruto_pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
