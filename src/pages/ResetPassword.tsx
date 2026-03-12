import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Lock, CheckCircle } from 'lucide-react';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    // Listen for PASSWORD_RECOVERY event from Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true);
      }
    });

    // Also check hash for recovery token (handles page reload)
    const hash = window.location.hash;
    if (hash.includes('type=recovery') || hash.includes('access_token')) {
      setIsRecovery(true);
    }

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      if (error.message.includes('expired') || error.message.includes('invalid')) {
        setError('Link expirado. Solicite um novo link de recuperação.');
      } else {
        setError('Erro ao atualizar senha. Tente novamente.');
      }
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 3000);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/30 px-4">
        <div className="bg-card rounded-2xl shadow-soft border p-8 max-w-sm text-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={24} className="text-primary" />
          </div>
          <h2 className="font-serif text-xl font-bold mb-2">Senha atualizada!</h2>
          <p className="text-muted-foreground text-sm">
            Redirecionando para o dashboard...
          </p>
        </div>
      </div>
    );
  }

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
          <div className="text-center">
            <h2 className="font-serif text-xl font-bold mb-1">Nova senha</h2>
            <p className="text-muted-foreground text-sm">
              Digite sua nova senha abaixo.
            </p>
          </div>

          {!isRecovery && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              <p className="text-destructive text-xs">
                Link inválido ou expirado. <a href="/forgot-password" className="underline font-medium">Solicite um novo link</a>.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Nova senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Confirmar senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                placeholder="Repita a nova senha"
              />
            </div>
            {error && (
              <p className="text-destructive text-sm bg-destructive/5 rounded-lg px-3 py-2">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading || !isRecovery}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all hover:shadow-md"
            >
              <Lock size={16} />
              {loading ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-6">
          © 2026 ImobSul Intelligence · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
