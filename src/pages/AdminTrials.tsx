import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, UserPlus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';

interface TrialLead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  state: string;
  questions_used: number | null;
  questions_limit: number | null;
  converted_to_user: boolean | null;
  created_at: string | null;
}

export default function AdminTrials() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [trials, setTrials] = useState<TrialLead[]>([]);
  const [loadingTrials, setLoadingTrials] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    state: 'SC',
    questions_limit: 5,
  });

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!loading && user && !isAdmin) navigate('/dashboard');
  }, [loading, user, isAdmin, navigate]);

  const fetchTrials = async () => {
    setLoadingTrials(true);
    const { data, error } = await supabase.functions.invoke('admin-manage-users', {
      body: { action: 'list_trials' },
    });
    if (data?.data) setTrials(data.data);
    if (error) toast.error('Erro ao carregar trials');
    setLoadingTrials(false);
  };

  useEffect(() => {
    if (isAdmin) fetchTrials();
  }, [isAdmin]);

  const handleCreate = async () => {
    if (!form.first_name || !form.last_name || !form.email || !form.state) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    setCreating(true);
    const { data, error } = await supabase.functions.invoke('admin-manage-users', {
      body: { action: 'create_trial', ...form },
    });
    setCreating(false);
    if (error || !data?.success) {
      toast.error('Erro ao criar trial');
    } else {
      toast.success('Trial criado com sucesso!');
      setForm({ first_name: '', last_name: '', email: '', phone: '', state: 'SC', questions_limit: 5 });
      setShowForm(false);
      fetchTrials();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.functions.invoke('admin-manage-users', {
      body: { action: 'delete_trial', id },
    });
    if (error) {
      toast.error('Erro ao excluir');
    } else {
      toast.success('Trial removido');
      fetchTrials();
    }
  };

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-muted transition-colors">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="font-serif text-lg font-bold flex items-center gap-2">
                <Users size={20} className="text-primary" />
                Gerenciar Trials
              </h1>
              <p className="text-xs text-muted-foreground">Criar e gerenciar usuários de teste</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <UserPlus size={16} />
            Novo Trial
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Create Form */}
        {showForm && (
          <section className="bg-card rounded-xl border p-6 shadow-soft animate-in slide-in-from-top-2">
            <h2 className="font-semibold text-sm mb-4">Criar Trial</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Nome *</label>
                <input
                  type="text"
                  value={form.first_name}
                  onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Sobrenome *</label>
                <input
                  type="text"
                  value={form.last_name}
                  onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Telefone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Estado *</label>
                <select
                  value={form.state}
                  onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {['PR', 'SC', 'RS'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Limite de perguntas</label>
                <input
                  type="number"
                  min={1}
                  value={form.questions_limit}
                  onChange={e => setForm(f => ({ ...f, questions_limit: parseInt(e.target.value) || 5 }))}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {creating ? 'Criando...' : 'Criar Trial'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-4 py-2 text-sm text-muted-foreground hover:bg-muted transition-colors"
              >
                Cancelar
              </button>
            </div>
          </section>
        )}

        {/* Trials List */}
        <section className="bg-card rounded-xl border shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-sm">Trials Ativos ({trials.length})</h2>
          </div>
          {loadingTrials ? (
            <p className="text-center text-sm text-muted-foreground py-8">Carregando...</p>
          ) : trials.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">Nenhum trial cadastrado</p>
          ) : (
            <div className="divide-y">
              {trials.map(t => (
                <div key={t.id} className="px-6 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{t.first_name} {t.last_name}</p>
                    <p className="text-xs text-muted-foreground">{t.email} · {t.state}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-muted-foreground">
                      {t.questions_used ?? 0}/{t.questions_limit ?? 5}
                    </span>
                    {t.converted_to_user && (
                      <span className="rounded-pill bg-primary/10 text-primary text-[10px] font-semibold px-2 py-0.5">
                        Convertido
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
