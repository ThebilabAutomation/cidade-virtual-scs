import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface CidadePerfil {
  id: string;
  label: string;
  key: string;
  estado: string;
  regiao: string | null;
  preco_medio_m2: string | null;
  perfil_mercado: string | null;
  destaque: string | null;
  fonte: string;
  referencia_periodo: string | null;
}

const STATE_GROUPS = [
  { label: '🟢 Santa Catarina', estado: 'SC' },
  { label: '🔵 Paraná', estado: 'PR' },
  { label: '🔴 Rio Grande do Sul', estado: 'RS' },
];

function perfilBadge(perfil: string | null) {
  if (!perfil) return null;
  const lower = perfil.toLowerCase();
  let classes = 'text-[10px] font-semibold px-2 py-0.5 rounded-full ';
  if (lower.includes('muito aquecido')) {
    classes += 'bg-emerald-100 text-emerald-700';
  } else if (lower.includes('aquecido')) {
    classes += 'bg-emerald-50 text-emerald-600';
  } else if (lower.includes('crescimento')) {
    classes += 'bg-amber-100 text-amber-700';
  } else {
    classes += 'bg-muted text-muted-foreground';
  }
  return <span className={classes}>{perfil}</span>;
}

const METHODOLOGY_TEXT =
  'Os dados desta seção são coletados de fontes regionais como Sinduscon, Secovi e associações locais, com atualização semestral ou anual. Diferente das cidades FipeZAP acima, não representam variação percentual contínua, mas sim faixas de preço médio por m² e perfil de mercado.';

export default function TabCidadesPerfil() {
  const [data, setData] = useState<CidadePerfil[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: items } = await supabase
        .from('cidades_perfil')
        .select('id,label,key,estado,regiao,preco_medio_m2,perfil_mercado,destaque,fonte,referencia_periodo');
      if (items) setData(items);
      setLoading(false);
    })();
  }, []);

  const grouped = STATE_GROUPS.map(group => ({
    ...group,
    items: data.filter(d => d.estado === group.estado),
  })).filter(g => g.items.length > 0);

  if (loading) return null;
  if (data.length === 0) return null;

  return (
    <div className="space-y-4 pt-4 border-t">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Outras Cidades do Sul</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                  <Info size={14} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[260px] text-xs">
                {METHODOLOGY_TEXT}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Dados de preço médio por m² — fontes regionais
        </p>
      </div>

      {/* Grouped by state */}
      {grouped.map(group => (
        <div key={group.estado}>
          <p className="text-xs font-semibold mb-2">{group.label}</p>
          <div className="space-y-2">
            {group.items.map(item => (
              <div
                key={item.id}
                className="rounded-lg border bg-card p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{item.label}</span>
                  {perfilBadge(item.perfil_mercado)}
                </div>
                {item.regiao && (
                  <p className="text-[10px] text-muted-foreground">{item.regiao}</p>
                )}
                {item.preco_medio_m2 && (
                  <p className="text-sm font-mono font-semibold text-primary">
                    {item.preco_medio_m2}
                  </p>
                )}
                {item.destaque && (
                  <p className="text-[10px] italic text-muted-foreground">
                    {item.destaque}
                  </p>
                )}
                <p className="text-[9px] text-muted-foreground pt-1 border-t">
                  Fonte: {item.fonte}
                  {item.referencia_periodo && ` • ${item.referencia_periodo}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Footer */}
      <p className="text-[10px] text-muted-foreground">
        Atualização semestral — dados coletados de fontes regionais independentes
      </p>
    </div>
  );
}
