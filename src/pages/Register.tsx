import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserPlus, Check } from 'lucide-react';

const PLANS = [
  { id: 'gold', name: 'Gold', price: 'R$97', features: ['50 perguntas/mês', 'Dados nacionais CBIC', 'Histórico de conversas'] },
  { id: 'pro', name: 'Pro', price: 'R$197', popular: true, features: ['200 perguntas/mês', 'Dados regionais Sul', 'Painel Mercado completo'] },
  { id: 'premium', name: 'Premium', price: 'R$397', features: ['Perguntas ilimitadas', 'Tudo do Pro', 'Suporte WhatsApp + API'] },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const urlPlan = searchParams.get('plan');
  const [selectedPlan, setSelectedPlan] = useState(urlPlan && PLANS.some(p => p.id === urlPlan) ? urlPlan : '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
  };

  const handleGoogle = async () => {
    const { error } = await signInWithGoogle();
    if (error) setError('Erro ao conectar com Google.');
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/30 px-4">
        <div className="bg-card rounded-2xl shadow-soft border p-8 max-w-sm text-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <UserPlus size={24} className="text-primary" />
          </div>
          <h2 className="font-serif text-xl font-bold mb-2">Conta criada!</h2>
          <p className="text-muted-foreground text-sm mb-4">
            Verifique seu email para confirmar o cadastro.
          </p>
          <Link to={`/login${selectedPlan ? `?plan=${selectedPlan}` : ''}`} className="text-primary font-medium text-sm hover:underline">
            Ir para login
          </Link>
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
          {/* Plan card if from URL */}
          {urlPlan && PLANS.find(p => p.id === urlPlan) && (() => {
            const plan = PLANS.find(p => p.id === urlPlan)!;
            return (
              <div className={`rounded-xl border p-4 flex items-center justify-between ${plan.popular ? 'border-primary bg-primary/5' : 'bg-muted/30'}`}>
                <div>
                  <span className="font-serif font-bold text-base">{plan.name}</span>
                  {plan.popular && <span className="ml-2 text-[10px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-semibold">Popular</span>}
                </div>
                <span className="font-mono font-bold text-lg text-primary">{plan.price}<span className="text-xs text-muted-foreground font-normal">/mês</span></span>
              </div>
            );
          })()}

          {/* Plan picker if no plan in URL */}
          {!urlPlan && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Escolha seu plano</label>
              <div className="grid grid-cols-3 gap-2">
                {PLANS.map(plan => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative rounded-xl border p-3 text-center transition-all ${selectedPlan === plan.id ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'hover:border-primary/40'}`}
                  >
                    {plan.popular && <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-semibold">Popular</span>}
                    {selectedPlan === plan.id && <Check size={14} className="absolute top-1.5 right-1.5 text-primary" />}
                    <div className="font-serif font-bold text-sm">{plan.name}</div>
                    <div className="font-mono text-sm font-bold text-primary mt-0.5">{plan.price}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">/mês</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 rounded-xl border bg-background px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
          >
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continuar com o Google
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">ou</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Email/Password form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Nome completo</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                placeholder="Seu nome completo"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                placeholder="seu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            {error && <p className="text-destructive text-sm bg-destructive/5 rounded-lg px-3 py-2">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all hover:shadow-md"
            >
              <UserPlus size={16} />
              {loading ? 'Criando...' : 'Criar conta'}
            </button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Já tem conta?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-6">
          © 2026 ImobSul Intelligence · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
