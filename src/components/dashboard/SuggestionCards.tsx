import { Building2, TrendingUp, BarChart3, HardHat, Briefcase } from "lucide-react";

interface SuggestionCardsProps {
  onSelect: (question: string) => void;
  selectedProfile: string;
}

const suggestionsByProfile: Record<string, { icon: typeof Building2; title: string; description: string }[]> = {
  geral: [
    { icon: Building2, title: "Cenário atual", description: "Qual é o cenário atual do mercado imobiliário no Sul do Brasil?" },
    { icon: TrendingUp, title: "Valorização de imóveis", description: "Quais regiões do Sul tiveram maior valorização este ano?" },
    { icon: BarChart3, title: "Dados de mercado", description: "Qual o preço médio do m² em Florianópolis atualmente?" },
    { icon: HardHat, title: "Construção civil", description: "Qual o custo médio de construção por m² no Sul do Brasil?" },
  ],
  corretor: [
    { icon: Briefcase, title: "Argumentos de venda", description: "Quais os melhores argumentos de venda para imóveis no Sul agora?" },
    { icon: TrendingUp, title: "Valorização de imóveis", description: "Quais regiões do Sul tiveram maior valorização este ano?" },
    { icon: BarChart3, title: "Dados de mercado", description: "Qual o preço médio do m² em Florianópolis atualmente?" },
    { icon: Building2, title: "Tendências do mercado", description: "Quais as principais tendências do mercado imobiliário no Sul?" },
  ],
  engenheiro: [
    { icon: HardHat, title: "Custo de construção", description: "Qual o custo médio de construção por m² no Sul do Brasil atualmente?" },
    { icon: BarChart3, title: "Dados de mercado", description: "Qual o preço médio do m² em Florianópolis atualmente?" },
    { icon: TrendingUp, title: "Valorização de imóveis", description: "Quais regiões do Sul tiveram maior valorização este ano?" },
    { icon: Building2, title: "Tendências do mercado", description: "Quais as principais tendências do mercado imobiliário no Sul?" },
  ],
  incorporador: [
    { icon: Building2, title: "Potencial de lançamentos", description: "Quais cidades do Sul têm maior potencial para novos lançamentos?" },
    { icon: TrendingUp, title: "Valorização de imóveis", description: "Quais regiões do Sul tiveram maior valorização este ano?" },
    { icon: BarChart3, title: "Dados de mercado", description: "Qual o preço médio do m² em Florianópolis atualmente?" },
    { icon: HardHat, title: "Custo de construção", description: "Qual o custo médio de construção por m² no Sul do Brasil?" },
  ],
  investidor: [
    { icon: TrendingUp, title: "Melhor retorno", description: "Qual cidade do Sul oferece melhor retorno para investimento imobiliário agora?" },
    { icon: BarChart3, title: "Dados de mercado", description: "Qual o preço médio do m² em Florianópolis atualmente?" },
    { icon: Building2, title: "Tendências do mercado", description: "Quais as principais tendências do mercado imobiliário no Sul?" },
    { icon: HardHat, title: "Construção civil", description: "Qual o custo médio de construção por m² no Sul do Brasil?" },
  ],
};

export default function SuggestionCards({ onSelect, selectedProfile }: SuggestionCardsProps) {
  const suggestions = suggestionsByProfile[selectedProfile] || suggestionsByProfile.geral;

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-8">
      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
        <Building2 className="text-primary" size={28} />
      </div>
      <h2 className="font-serif text-xl font-bold text-foreground mb-1">
        Analista Imobiliário
      </h2>
      <p className="text-sm text-muted-foreground text-center max-w-md mb-6">
        Olá! Sou seu assistente de inteligência imobiliária. Faça perguntas sobre mercado, dados e construção civil.
      </p>
      <p className="text-xs text-muted-foreground mb-4">
        Comece com uma dessas perguntas:
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
        {suggestions.map((s, i) => (
          <button
            key={`${selectedProfile}-${i}`}
            onClick={() => onSelect(s.description)}
            className="flex items-start gap-3 rounded-xl border bg-card p-4 text-left hover:border-primary/30 hover:shadow-md transition-all group"
          >
            <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <s.icon size={18} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{s.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {s.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
