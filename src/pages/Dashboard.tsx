import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Sidebar from '@/components/dashboard/Sidebar';
import ChatPanel from '@/components/dashboard/ChatPanel';
import MarketPanel from '@/components/dashboard/MarketPanel';

interface Session {
  id: string;
  session_title: string | null;
  updated_at: string | null;
}

export default function Dashboard() {
  const { user, profile, loading, isAdmin, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState('corretor');
  const [clearTrigger, setClearTrigger] = useState(0);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  const fetchSessions = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('chat_sessions')
      .select('id, session_title, updated_at')
      .order('updated_at', { ascending: false })
      .limit(10);
    if (data) setSessions(data);
  };

  useEffect(() => {
    if (user) fetchSessions();
  }, [user]);

  const handleNewConversation = () => {
    setActiveSessionId(null);
  };

  const handleClearConversation = () => {
    setActiveSessionId(null);
    setClearTrigger((c) => c + 1);
  };

  const handleSessionCreated = (sessionId: string) => {
    setActiveSessionId(sessionId);
    fetchSessions();
  };

  const handleMessageSent = () => {
    fetchSessions();
    refreshProfile();
  };

  const handleSignOut = useCallback(async () => {
    await signOut();
    navigate('/login');
  }, [signOut, navigate]);

  if (loading || !user || !profile) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar
        profile={profile}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewConversation={handleNewConversation}
        onSignOut={handleSignOut}
        isAdmin={isAdmin}
      />
      <ChatPanel
        user={user}
        profile={profile}
        activeSessionId={activeSessionId}
        selectedProfile={selectedProfile}
        onProfileChange={setSelectedProfile}
        onSessionCreated={handleSessionCreated}
        onMessageSent={handleMessageSent}
        onClearConversation={handleClearConversation}
        clearTrigger={clearTrigger}
      />
      <MarketPanel plan={profile.plan || 'trial'} />
    </div>
  );
}
