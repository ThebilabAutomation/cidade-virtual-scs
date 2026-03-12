import { useNavigate } from "react-router-dom";

export default function PrivacidadePage() {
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
        <h1 className="font-serif text-3xl font-bold mb-1">Política de Privacidade</h1>
        <p className="text-sm text-muted-foreground mb-1">Em conformidade com a LGPD — Lei nº 13.709/2018</p>
        <p className="text-sm text-muted-foreground mb-10">Última atualização: fevereiro de 2026</p>

        <div className="prose prose-sm max-w-none space-y-6 text-foreground">
          <h2 className="font-serif text-xl font-bold">1. CONTROLADOR DOS DADOS</h2>
          <p>A ImobSul Intelligence é a Controladora dos dados pessoais coletados nesta Plataforma, nos termos do art. 5º, VI da Lei nº 13.709/2018 (LGPD). Contato do encarregado (DPO): contato@imobsul.com.br</p>

          <h2 className="font-serif text-xl font-bold">2. DADOS COLETADOS E FINALIDADES</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead>
                <tr className="bg-muted">
                  <th className="border p-2 text-left font-semibold">Dado</th>
                  <th className="border p-2 text-left font-semibold">Finalidade</th>
                  <th className="border p-2 text-left font-semibold">Base Legal (LGPD)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Nome e sobrenome", "Identificação e personalização", "Execução de contrato (art. 7º, V)"],
                  ["Email", "Comunicação e acesso", "Execução de contrato (art. 7º, V)"],
                  ["Estado (RS/SC/PR)", "Personalização regional", "Execução de contrato (art. 7º, V)"],
                  ["Telefone (opcional)", "Suporte ao cliente", "Consentimento (art. 7º, I)"],
                  ["Histórico de conversas", "Memória e continuidade do serviço", "Execução de contrato (art. 7º, V)"],
                  ["Dados de uso", "Melhoria da plataforma", "Legítimo interesse (art. 7º, IX)"],
                ].map(([dado, finalidade, base], i) => (
                  <tr key={i}>
                    <td className="border p-2">{dado}</td>
                    <td className="border p-2">{finalidade}</td>
                    <td className="border p-2">{base}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="font-serif text-xl font-bold">3. COMPARTILHAMENTO DE DADOS</h2>
          <p>Os dados do Usuário podem ser compartilhados com:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Supabase</strong> (infraestrutura de banco de dados — EUA): dados armazenados com criptografia AES-256, conforme cláusulas contratuais padrão LGPD;</li>
            <li><strong>OpenRouter / OpenAI</strong> (processamento de IA — EUA): somente o conteúdo das mensagens, sem identificação pessoal;</li>
            <li>Autoridades competentes, quando exigido por lei.</li>
          </ul>
          <p>Não vendemos, alugamos ou cedemos dados pessoais a terceiros para fins comerciais.</p>

          <h2 className="font-serif text-xl font-bold">4. TRANSFERÊNCIA INTERNACIONAL DE DADOS</h2>
          <p>Esta Plataforma utiliza serviços de infraestrutura baseados nos Estados Unidos (Supabase, OpenRouter). A transferência é realizada com base em garantias contratuais adequadas, conforme arts. 33 a 36 da LGPD e regulamentação da ANPD.</p>

          <h2 className="font-serif text-xl font-bold">5. RETENÇÃO DE DADOS</h2>
          <p>Os dados são mantidos enquanto a conta estiver ativa e por até 5 (cinco) anos após o encerramento, para cumprimento de obrigações legais e fiscais. Dados de Trial são mantidos por 12 (doze) meses.</p>

          <h2 className="font-serif text-xl font-bold">6. DIREITOS DO TITULAR</h2>
          <p>Conforme arts. 17 a 22 da LGPD, o Usuário tem direito a:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Confirmação</strong> da existência de tratamento;</li>
            <li><strong>Acesso</strong> aos dados coletados;</li>
            <li><strong>Correção</strong> de dados incompletos ou desatualizados;</li>
            <li><strong>Eliminação</strong> dos dados desnecessários;</li>
            <li><strong>Portabilidade</strong> dos dados a outro fornecedor;</li>
            <li><strong>Revogação do consentimento</strong> a qualquer momento;</li>
            <li><strong>Oposição</strong> ao tratamento realizado sem consentimento.</li>
          </ul>
          <p>Para exercer esses direitos, envie solicitação para contato@imobsul.com.br. Responderemos em até 15 (quinze) dias úteis.</p>

          <h2 className="font-serif text-xl font-bold">7. COOKIES</h2>
          <p>Utilizamos cookies essenciais para funcionamento da Plataforma e cookies analíticos para melhoria da experiência. Ao aceitar os cookies no cadastro, o Usuário consente com seu uso. É possível desabilitar cookies nas configurações do navegador, o que pode afetar funcionalidades da Plataforma.</p>

          <h2 className="font-serif text-xl font-bold">8. SEGURANÇA</h2>
          <p>Adotamos medidas técnicas e organizacionais para proteção dos dados, incluindo:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Criptografia em trânsito (TLS 1.3) e em repouso;</li>
            <li>Controle de acesso por autenticação;</li>
            <li>Monitoramento de acessos e logs de segurança;</li>
            <li>Backups regulares com retenção segura.</li>
          </ul>
          <p>Em caso de incidente de segurança que possa causar risco ao Usuário, a ANPD e os titulares afetados serão notificados nos prazos legais, conforme art. 48 da LGPD.</p>

          <h2 className="font-serif text-xl font-bold">9. ALTERAÇÕES NESTA POLÍTICA</h2>
          <p>Esta Política pode ser atualizada periodicamente. Notificaremos o Usuário por email sobre mudanças relevantes com antecedência mínima de 15 dias.</p>

          <h2 className="font-serif text-xl font-bold">10. CONTATO E DPO</h2>
          <p>Encarregado de Proteção de Dados (DPO):<br />Email: contato@imobsul.com.br<br />Autoridade Nacional de Proteção de Dados (ANPD): www.gov.br/anpd</p>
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
