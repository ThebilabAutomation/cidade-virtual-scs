import { useNavigate } from "react-router-dom";

export default function TermosPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-14">
          <button onClick={() => navigate("/")} className="flex items-center gap-1.5">
            <span className="font-serif text-lg font-bold tracking-tight">
              Imob<span className="text-primary">Sul</span>
            </span>
            <span className="text-[10px] text-muted-foreground tracking-widest uppercase">Intelligence</span>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/login")} className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5">Entrar</button>
            <button onClick={() => navigate("/")} className="rounded-lg bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 hover:opacity-90">Testar grátis</button>
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-serif text-3xl font-bold mb-2">Termos de Uso e Condições de Serviço</h1>
        <p className="text-sm text-muted-foreground mb-10">Última atualização: fevereiro de 2026</p>

        <div className="prose prose-sm max-w-none space-y-6 text-foreground">
          <h2 className="font-serif text-xl font-bold">1. ACEITAÇÃO DOS TERMOS</h2>
          <p>Ao acessar ou utilizar a plataforma ImobSul Intelligence ("Plataforma"), você ("Usuário") concorda com estes Termos de Uso. Caso não concorde, não utilize a Plataforma. O uso continuado após alterações implica aceitação das novas condições. Estes Termos são regidos pela Lei nº 13.105/2015 (Código de Processo Civil), Lei nº 10.406/2002 (Código Civil), Lei nº 8.078/1990 (Código de Defesa do Consumidor) e Lei nº 12.965/2014 (Marco Civil da Internet).</p>

          <h2 className="font-serif text-xl font-bold">2. DESCRIÇÃO DO SERVIÇO</h2>
          <p>A ImobSul Intelligence é uma plataforma de Software como Serviço (SaaS) que fornece análises de inteligência de mercado imobiliário para profissionais do setor na Região Sul do Brasil (RS, SC e PR), com base em dados públicos de fontes como CBIC, FipeZAP, Banco Central do Brasil, ABECIP e SECOVI.</p>
          <p>As informações fornecidas têm caráter informativo e analítico, não constituindo consultoria financeira, jurídica ou de investimentos. O Usuário é o único responsável pelas decisões tomadas com base nas análises geradas pela Plataforma.</p>

          <h2 className="font-serif text-xl font-bold">3. PLANOS E PAGAMENTOS</h2>
          <p>3.1 A Plataforma oferece os seguintes planos de assinatura mensal: Gold (R$97/mês), Pro (R$197/mês) e Premium (R$397/mês), além de período de avaliação gratuita ("Trial") com limite de 5 (cinco) perguntas.</p>
          <p>3.2 Os valores são cobrados mensalmente de forma antecipada. O não pagamento implica suspensão imediata do acesso.</p>
          <p>3.3 O cancelamento pode ser realizado a qualquer momento, com efeito ao final do período já pago, sem reembolso proporcional, conforme art. 49 do CDC aplicado a serviços digitais contratados online.</p>
          <p>3.4 O Usuário tem direito ao cancelamento sem ônus em até 7 (sete) dias corridos após a primeira contratação, nos termos do art. 49 do Código de Defesa do Consumidor, com reembolso integral dos valores pagos.</p>

          <h2 className="font-serif text-xl font-bold">4. TRIAL GRATUITO</h2>
          <p>O período de avaliação gratuita ("Trial") oferece 5 (cinco) consultas sem custo, sem necessidade de cadastro de meio de pagamento. Ao término do Trial, o acesso é automaticamente encerrado, sendo necessária a contratação de um plano pago para continuar utilizando a Plataforma.</p>

          <h2 className="font-serif text-xl font-bold">5. PROPRIEDADE INTELECTUAL</h2>
          <p>5.1 Todo o conteúdo da Plataforma, incluindo textos, análises geradas por inteligência artificial, layout, logotipos e código-fonte, é de propriedade exclusiva da ImobSul Intelligence ou de seus licenciantes, protegidos pela Lei nº 9.610/1998 (Lei de Direitos Autorais) e Lei nº 9.279/1996 (Propriedade Industrial).</p>
          <p>5.2 É vedado ao Usuário reproduzir, distribuir, sublicenciar, vender ou criar obras derivadas do conteúdo da Plataforma sem autorização expressa e por escrito.</p>
          <p>5.3 Os dados inseridos pelo Usuário na Plataforma permanecem de sua propriedade. A ImobSul Intelligence não reivindica direitos sobre o conteúdo gerado pelo Usuário.</p>

          <h2 className="font-serif text-xl font-bold">6. LIMITAÇÃO DE RESPONSABILIDADE</h2>
          <p>6.1 A ImobSul Intelligence não se responsabiliza por:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Decisões de negócio, investimento ou financeiras tomadas com base nas análises da Plataforma;</li>
            <li>Imprecisões nos dados de fontes terceiras (CBIC, FipeZAP, BCB, ABECIP);</li>
            <li>Indisponibilidade temporária da Plataforma por manutenção ou força maior;</li>
            <li>Danos indiretos, lucros cessantes ou perda de dados.</li>
          </ul>
          <p>6.2 A responsabilidade total da ImobSul Intelligence, em qualquer hipótese, fica limitada ao valor pago pelo Usuário nos últimos 3 (três) meses de assinatura.</p>

          <h2 className="font-serif text-xl font-bold">7. CONDUTA DO USUÁRIO</h2>
          <p>É vedado ao Usuário:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Utilizar a Plataforma para fins ilegais ou que violem direitos de terceiros;</li>
            <li>Tentar acessar áreas restritas ou realizar engenharia reversa;</li>
            <li>Compartilhar credenciais de acesso com terceiros;</li>
            <li>Utilizar meios automatizados para extração massiva de dados ("scraping").</li>
          </ul>
          <p>A violação destas regras implica suspensão ou encerramento imediato da conta, sem direito a reembolso.</p>

          <h2 className="font-serif text-xl font-bold">8. DISPONIBILIDADE DO SERVIÇO</h2>
          <p>A ImobSul Intelligence envidará esforços razoáveis para manter a Plataforma disponível 24 (vinte e quatro) horas por dia, 7 (sete) dias por semana, mas não garante disponibilidade ininterrupta. Manutenções programadas serão comunicadas com antecedência mínima de 24 horas quando possível.</p>

          <h2 className="font-serif text-xl font-bold">9. ALTERAÇÕES NOS TERMOS</h2>
          <p>Estes Termos podem ser alterados a qualquer momento. O Usuário será notificado por email com antecedência mínima de 15 (quinze) dias. O uso continuado após este prazo implica aceitação das novas condições.</p>

          <h2 className="font-serif text-xl font-bold">10. FORO E LEI APLICÁVEL</h2>
          <p>Estes Termos são regidos pelas leis da República Federativa do Brasil. Fica eleito o foro da Comarca de Porto Alegre/RS para dirimir quaisquer controvérsias decorrentes deste instrumento, com renúncia expressa a qualquer outro, por mais privilegiado que seja.</p>

          <h2 className="font-serif text-xl font-bold">11. CONTATO</h2>
          <p>Para dúvidas sobre estes Termos:</p>
          <p>Email: contato@imobsul.com.br<br />Endereço: Sul do Brasil — RS, SC e PR</p>
        </div>
      </main>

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
    </div>
  );
}
