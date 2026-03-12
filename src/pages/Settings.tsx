import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Save, User, Shield, Bell, Crown, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    company_name: '',
    company_website: '',
    city: '',
    state: '',
    consent_privacy: false,
    consent_marketing: false,
    consent_cookies: false,
  });

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  useEffect(() => {
    if (profile && user) {
      setForm({
        full_name: (profile as any).full_name || '',
        email: user.email || '',
        phone: (profile as any).phone || '',
        company_name: (profile as any).company_name || '',
        company_website: (profile as any).company_website || '',
        city: (profile as any).city || '',
        state: (profile as any).state || '',
        consent_privacy: (profile as any).consent_privacy || false,
        consent_marketing: (profile as any).consent_marketing || false,
        consent_cookies: (profile as any).consent_cookies || false,
      });
    }
  }, [profile, user]);

  const handleSave = async () => {
    if (!user) return;

    // Validate required privacy consent
    if (!form.consent_privacy) {
      toast.error('Você precisa aceitar a Política de Privacidade para continuar.');
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: form.full_name,
        phone: form.phone,
        company_name: form.company_name,
        company_website: form.company_website,
        city: form.city,
        state: form.state,
        consent_privacy: form.consent_privacy,
        consent_marketing: form.consent_marketing,
        consent_cookies: form.consent_cookies,
        updated_at: new Date().toISOString(),
      } as any)
      .eq('user_id', user.id);

    setSaving(false);
    if (error) {
      toast.error('Erro ao salvar alterações');
    } else {
      toast.success('Perfil atualizado com sucesso!');
      await refreshProfile();
    }
  };

  if (loading || !user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    );
  }

  const isPlanBasic = profile.plan === 'gold' || profile.plan === 'trial';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-serif text-lg font-bold">Configurações</h1>
            <p className="text-xs text-muted-foreground">Gerencie seu perfil e preferências</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Upgrade CTA for basic plans */}
        {isPlanBasic && (
          <section className="rounded-xl border border-primary/30 bg-gradient-to-r from-primary/5 to-accent p-5 shadow-soft">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Crown size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="font-serif font-bold text-sm mb-1">Desbloqueie todo o potencial</h2>
                <p className="text-xs text-muted-foreground mb-3">
                  {profile.plan === 'trial'
                    ? 'Você está no modo Trial. Faça upgrade para acessar análises ilimitadas, painel de mercado completo e histórico de conversas.'
                    : 'Faça upgrade para o plano Pro ou Premium e tenha acesso a análises ilimitadas, painel de mercado completo e muito mais.'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/register?plan=pro')}
                    className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Upgrade para Pro
                  </button>
                  <button
                    onClick={() => navigate('/#planos')}
                    className="rounded-lg border border-primary text-primary px-4 py-2 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    Ver planos
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Personal Info */}
        <section className="bg-card rounded-xl border p-6 shadow-soft">
          <div className="flex items-center gap-2 mb-4">
            <User size={18} className="text-primary" />
            <h2 className="font-semibold text-sm">Dados Pessoais</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Nome completo</label>
              <input
                type="text"
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                disabled
                className="w-full rounded-lg border bg-muted px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Telefone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="(00) 00000-0000"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Cidade</label>
              <input
                type="text"
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Estado</label>
              <select
                value={form.state}
                onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Selecione</option>
                {['PR', 'SC', 'RS'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Nome da Empresa</label>
              <input
                type="text"
                value={form.company_name}
                onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                placeholder="Ex: Construtora ABC"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Site da Empresa</label>
              <div className="relative">
                <input
                  type="url"
                  value={form.company_website}
                  onChange={e => setForm(f => ({ ...f, company_website: e.target.value }))}
                  placeholder="https://www.suaempresa.com.br"
                  className="w-full rounded-lg border bg-background px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {form.company_website && (
                  <ExternalLink size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Plan Info */}
        <section className="bg-card rounded-xl border p-6 shadow-soft">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} className="text-primary" />
            <h2 className="font-semibold text-sm">Plano Atual</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-block rounded-pill px-3 py-1 text-xs font-bold uppercase ${
              profile.plan === 'premium' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' :
              profile.plan === 'pro' ? 'bg-blue-100 text-blue-800' :
              'bg-amber-100 text-amber-800'
            }`}>
              {profile.plan}
            </span>
            <span className="text-sm text-muted-foreground">
              {profile.plan === 'premium' ? 'Acesso ilimitado' :
               `${profile.questions_used ?? 0}/${profile.questions_limit ?? 50} perguntas usadas`}
            </span>
          </div>
        </section>

        {/* Privacy & Consent */}
        <section className="bg-card rounded-xl border p-6 shadow-soft">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-primary" />
            <h2 className="font-semibold text-sm">Privacidade e Consentimento</h2>
          </div>
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent_privacy}
                onChange={e => setForm(f => ({ ...f, consent_privacy: e.target.checked }))}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary"
              />
              <div>
                <p className="text-sm font-medium">
                  Política de Privacidade <span className="text-destructive">*</span>
                </p>
                <p className="text-xs text-muted-foreground">Aceito os termos de uso e política de privacidade da ImobSul Intelligence.</p>
                {!form.consent_privacy && (
                  <p className="text-xs text-destructive mt-1">Campo obrigatório</p>
                )}
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent_marketing}
                onChange={e => setForm(f => ({ ...f, consent_marketing: e.target.checked }))}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary"
              />
              <div>
                <p className="text-sm font-medium">Comunicações de Marketing</p>
                <p className="text-xs text-muted-foreground">Aceito receber novidades, análises de mercado e ofertas por email.</p>
              </div>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent_cookies}
                onChange={e => setForm(f => ({ ...f, consent_cookies: e.target.checked }))}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary"
              />
              <div>
                <p className="text-sm font-medium">Cookies</p>
                <p className="text-xs text-muted-foreground">Aceito o uso de cookies para melhorar a experiência de uso.</p>
              </div>
            </label>
          </div>
        </section>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity shadow-soft"
        >
          <Save size={16} />
          {saving ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </div>
  );
}
