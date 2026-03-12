import { Building2, MapPin } from 'lucide-react';

interface Props {
  totalImoveis: number;
  totalBairros: number;
}

export default function CidadeVirtualHeader({ totalImoveis, totalBairros }: Props) {
  const now = new Date();
  const mesAno = now.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });

  return (
    <div className="px-4 pt-4 pb-3 bg-card border-b">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Building2 size={20} className="text-primary" />
          <h1 className="font-serif text-lg font-bold">Cidade Virtual</h1>
          <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            Beta
          </span>
        </div>
        <div className="flex items-center gap-5 text-xs">
          <div className="text-center">
            <p className="font-mono text-base font-bold">{totalImoveis.toLocaleString('pt-BR')}</p>
            <p className="text-muted-foreground">Imóveis</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-base font-bold">{totalBairros}</p>
            <p className="text-muted-foreground">Bairros</p>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
        <MapPin size={11} /> Santa Cruz do Sul · RS · Fonte: Imobel · Atualizado em {mesAno}
      </p>
    </div>
  );
}
