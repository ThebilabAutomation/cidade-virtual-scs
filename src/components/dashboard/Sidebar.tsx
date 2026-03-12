import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MessageSquarePlus, Settings, LogOut, Users, Crown, LayoutDashboard, MessageSquare, BarChart3, Map, Globe, Star } from 'lucide-react';
import FAQDialog from './FAQDialog';

interface Profile {
  full_name: string | null;
  plan: string | null;
  questions_used: number | null;
  questions_limit: number | null;
}

interface Session {
  id: string;
  session_title: string | null;
  updated_at: string | null;
}

interface SidebarProps {
  profile: Profile;
  sessions: Session[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewConversation: () => void;
  onSignOut: () => void;
  isAdmin: boolean;
}

function PlanBadge({ plan }: { plan: string }) {
  const styles: Record<string, string> = {
    trial: 'bg-muted text-muted-foreground',
    gold: 'bg-amber-100 text-amber-800',
    pro: 'bg-blue-100 text-blue-800',
    premium: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white',
  };
  return (
    <span className={`inline-block rounded-pill px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[plan] || styles.trial}`}>
      {plan === 'premium' && <Crown size={10} className="inline mr-1 -mt-0.5" />}
      {plan === 'trial' ? 'Trial' : plan}
    </span>
  );
}

function UsageBar({ used, limit, plan }: { used: number; limit: number; plan: string }) {
  if (plan === 'premium') {
    return <p className="text-xs text-primary font-medium">Ilimitado ✓</p>;
  }
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  const color = pct >= 90 ? 'bg-destructive' : pct >= 70 ? 'bg-amber-400' : 'bg-primary';
  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground mb-1">
        <span>{used}/{limit} perguntas</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Sidebar({ profile, sessions, activeSessionId, onSelectSession, onNewConversation, onSignOut, isAdmin }: SidebarProps) {
  const navigate = useNavigate();

  return (
    <aside className="w-[220px] shrink-0 h-screen flex flex-col bg-card border-r">
      {/* Logo */}
      <div className="px-4 pt-5 pb-3">
        <h1 className="font-serif text-lg font-bold tracking-tight">
          Imob<span className="text-primary">Sul</span>
        </h1>
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Intelligence</p>
      </div>

      {/* User card */}
      <div className="mx-3 p-3 rounded-xl border bg-background space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-sm font-bold">
            {(profile.full_name || '?')[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{profile.full_name || 'Usuário'}</p>
            <PlanBadge plan={profile.plan || 'gold'} />
          </div>
        </div>
        <UsageBar used={profile.questions_used ?? 0} limit={profile.questions_limit ?? 50} plan={profile.plan || 'gold'} />
      </div>

      {/* New conversation button */}
      <div className="px-3 mt-3">
        <button
          onClick={onNewConversation}
          className="w-full flex items-center gap-2 justify-center rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-90 transition-all hover:shadow-md"
        >
          <MessageSquarePlus size={16} />
          Nova conversa
        </button>
      </div>

      {/* Navigation */}
      <div className="px-3 mt-3 space-y-0.5">
        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider px-2 mb-1">Principal</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <LayoutDashboard size={14} /> Dashboard
        </button>
        <button
          onClick={() => navigate('/cidade-virtual')}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <Map size={14} /> Cidade Virtual
          <span className="ml-auto text-[9px] font-semibold uppercase bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">Novo</span>
        </button>
      </div>

      {/* Sessions list */}
      <div className="px-3 mt-2 mb-1">
        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider px-2">Histórico</p>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {sessions.map(s => (
          <button
            key={s.id}
            onClick={() => onSelectSession(s.id)}
            className={`w-full text-left rounded-lg px-3 py-2 text-sm transition-all ${
              s.id === activeSessionId ? 'bg-accent text-accent-foreground font-medium shadow-sm' : 'hover:bg-muted text-muted-foreground'
            }`}
          >
            <p className="truncate text-[13px]">{s.session_title || 'Sem título'}</p>
            <p className="text-[11px] opacity-60 mt-0.5">
              {s.updated_at ? formatDistanceToNow(new Date(s.updated_at), { addSuffix: true, locale: ptBR }) : ''}
            </p>
          </button>
        ))}
        {sessions.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">Nenhuma conversa ainda</p>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-3 py-3 space-y-0.5">
        {isAdmin && (
          <button
            onClick={() => navigate('/admin/trials')}
            className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-primary px-2 py-1.5 rounded-lg hover:bg-accent transition-colors"
          >
            <Users size={14} /> Gerenciar Trials
          </button>
        )}
        <button
          onClick={() => navigate('/settings')}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <Settings size={14} /> Configurações
        </button>
        <FAQDialog />
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive px-2 py-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <LogOut size={14} /> Sair
        </button>
      </div>
    </aside>
  );
}
