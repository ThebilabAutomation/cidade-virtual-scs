import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Mail } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://imobsul.netlify.app/reset-password',
    });
    setLoading(false);
    if (error) {
      setError('Erro ao enviar email. Verifique o endereço e tente novamente.');
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/30 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-white font-serif font-bold text-2xl">iS</span>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            Imob<span className="text-primary">Sul</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Intelligence</p>
        </div>

        <div className="bg-card rounded-2xl shadow-soft border p-6 space-y-4">
          {sent ? (
            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Mail size={24} className="text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold">Email enviado!</h2>
              <p className="text-muted-foreground text-sm">
                Verifique sua caixa de entrada e clique no link para redefinir sua senha.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-primary font-medium text-sm hover:underline"
              >
                <ArrowLeft size={14} />
                Voltar ao login
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h2 className="font-serif text-xl font-bold mb-1">Esqueceu a senha?</h2>
                <p className="text-muted-foreground text-sm">
                  Digite seu email e enviaremos um link para redefinir sua senha.
                </p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                    placeholder="seu@email.com"
                  />
                </div>
                {error && (
                  <p className="text-destructive text-sm bg-destructive/5 rounded-lg px-3 py-2">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all hover:shadow-md"
                >
                  <Mail size={16} />
                  {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                </button>
              </form>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
                  <ArrowLeft size={12} />
                  Voltar ao login
                </Link>
              </p>
            </>
          )}
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-6">
          © 2026 ImobSul Intelligence · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
