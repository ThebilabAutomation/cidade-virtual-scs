import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const faqItems = [
  {
    q: "O que é o ImobSul Intelligence?",
    a: "É uma plataforma de inteligência artificial especializada no mercado imobiliário do Sul do Brasil. Oferecemos análises, dados de mercado e insights para corretores, engenheiros, incorporadores e investidores.",
  },
  {
    q: "Quais perfis de análise estão disponíveis?",
    a: "Oferecemos 5 perfis: Geral, Corretor, Engenheiro, Incorporador e Investidor. Cada perfil adapta as respostas ao contexto profissional do usuário.",
  },
  {
    q: "Qual a diferença entre os planos Gold, Pro e Premium?",
    a: "O plano Gold oferece 50 perguntas/mês, o Pro oferece 200 perguntas/mês com prioridade, e o Premium tem perguntas ilimitadas com acesso a recursos exclusivos.",
  },
  {
    q: "Como funciona o limite de perguntas?",
    a: "Cada plano tem um número de perguntas mensais. O contador é reiniciado no início de cada mês. Você pode acompanhar seu uso na barra lateral.",
  },
  {
    q: "Os dados de mercado são atualizados com que frequência?",
    a: "Os indicadores do painel de mercado são atualizados semanalmente com dados de fontes oficiais como IBGE, Banco Central e associações do setor imobiliário.",
  },
  {
    q: "Posso exportar as conversas?",
    a: "Atualmente as conversas ficam salvas no seu histórico e podem ser acessadas a qualquer momento pela barra lateral.",
  },
  {
    q: "Quais regiões do Sul são cobertas?",
    a: "Cobrimos os três estados do Sul: Paraná, Santa Catarina e Rio Grande do Sul, com foco nas principais capitais e regiões metropolitanas.",
  },
  {
    q: "Como altero meus dados pessoais?",
    a: "Acesse a página de Configurações através do menu lateral. Lá você pode atualizar nome, telefone, cidade e outras informações.",
  },
  {
    q: "A plataforma é segura?",
    a: "Sim! Utilizamos criptografia de ponta a ponta, autenticação segura e seus dados são protegidos conforme a LGPD.",
  },
  {
    q: "Como entro em contato com o suporte?",
    a: "Você pode enviar dúvidas diretamente pelo chat ou entrar em contato pelo e-mail suporte@imobsul.com.br.",
  },
  {
    q: "O que é o Score ImobSul e como ele é calculado?",
    a: "O Score ImobSul é uma nota de 0 a 100 que resume a saúde do mercado imobiliário no Sul do Brasil. Ele combina cinco fatores com pesos diferentes: custo do crédito (Selic e financiamentos) com peso de 25%, evolução dos preços dos imóveis (FipeZAP) com peso de 25%, custo da construção (CUB e INCC) com peso de 20%, volume de financiamentos (SBPE e FGTS) com peso de 20%, e cenário econômico geral (IPCA e PIB) com peso de 10%. Quanto mais alto o score, mais favorável é o momento para comprar, vender ou investir. É atualizado mensalmente com dados oficiais do Banco Central, CBIC, FipeZAP e IBGE.",
  },
];

export default function FAQDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-lg hover:bg-muted transition-colors">
          <HelpCircle size={14} /> FAQ
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">Perguntas Frequentes</DialogTitle>
        </DialogHeader>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-sm">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </DialogContent>
    </Dialog>
  );
}
