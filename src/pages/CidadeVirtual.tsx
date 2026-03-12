import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import { supabase } from '@/integrations/supabase/client';
import CidadeVirtualMap from '@/components/cidade-virtual/CidadeVirtualMap';
import CidadeVirtualAnalytics from '@/components/cidade-virtual/CidadeVirtualAnalytics';
import CidadeVirtualChat from '@/components/cidade-virtual/CidadeVirtualChat';
import CidadeVirtualHeader from '@/components/cidade-virtual/CidadeVirtualHeader';
import { Lock, Crown, MessageSquare, X } from 'lucide-react';

interface Session {
  id: string;
  session_title: string | null;
  updated_at: string | null;
}

export interface Imovel {
  id: string | null;
  bairro: string | null;
  cidade: string | null;
  tipo: string | null;
  transacao: string | null;
  valor: number | null;
  latitude: number | null;
  longitude: number | null;
  dormitorios: number | null;
  area_privativa_m2: number | null;
}

export interface BairroStats {
  bairro: string | null;
  cidade: string | null;
  total_imoveis: number | null;
  venda_mediana: number | null;
  aluguel_media: number | null;
  preco_m2_medio: number | null;
  yield_bruto_pct: number | null;
  lat_centro: number | null;
  lng_centro: number | null;
}

const FILTER_OPTIONS = ['Todos', 'Venda', 'Aluguel', 'Apartamentos', 'Terrenos', 'Comercial'];

export default function CidadeVirtual() {
  const { user, profile, loading, isAdmin, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [bairrosStats, setBairrosStats] = useState<BairroStats[]>([]);
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [mapCenter, setMapCenter] = useState<[number, number]>([-29.716, -52.428]);
  const [mapZoom, setMapZoom] = useState(13);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  // Fetch sessions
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

  // Fetch imoveis
  useEffect(() => {
    (async () => {
      setLoadingData(true);
      const [imoveisRes, bairrosRes] = await Promise.all([
        supabase
          .from('imoveis_unicos')
          .select('id, bairro, cidade, tipo, transacao, valor, latitude, longitude, dormitorios, area_privativa_m2')
          .eq('cidade', 'Santa Cruz do Sul')
          .eq('ativo', true)
          .not('latitude', 'is', null)
          .not('longitude', 'is', null)
          .limit(1000),
        supabase
          .from('bairros_stats')
          .select('bairro, cidade, total_imoveis, venda_mediana, aluguel_media, preco_m2_medio, yield_bruto_pct, lat_centro, lng_centro')
          .eq('cidade', 'Santa Cruz do Sul')
          .order('yield_bruto_pct', { ascending: false }),
      ]);
      if (imoveisRes.data) setImoveis(imoveisRes.data);
      if (bairrosRes.data) setBairrosStats(bairrosRes.data);
      setLoadingData(false);
    })();
  }, []);

  const filteredImoveis = imoveis.filter((im) => {
    if (activeFilter === 'Todos') return true;
    if (activeFilter === 'Venda') return im.transacao?.toLowerCase() === 'venda';
    if (activeFilter === 'Aluguel') return im.transacao?.toLowerCase() === 'aluguel';
    if (activeFilter === 'Apartamentos') return im.tipo?.toLowerCase().includes('apartamento');
    if (activeFilter === 'Terrenos') return im.tipo?.toLowerCase().includes('terreno');
    if (activeFilter === 'Comercial') return im.tipo?.toLowerCase().includes('comercial') || im.tipo?.toLowerCase().includes('sala') || im.tipo?.toLowerCase().includes('loja');
    return true;
  });

  const handleBairroClick = (bairro: BairroStats) => {
    if (bairro.lat_centro && bairro.lng_centro) {
      setMapCenter([bairro.lat_centro, bairro.lng_centro]);
      setMapZoom(15);
    }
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

  const isPremium = profile.plan === 'premium' || profile.plan === 'pro';

  if (!isPremium) {
    return (
      <div className="h-screen flex overflow-hidden bg-background">
        <Sidebar
          profile={profile}
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectSession={setActiveSessionId}
          onNewConversation={() => setActiveSessionId(null)}
          onSignOut={handleSignOut}
          isAdmin={isAdmin}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4 max-w-md px-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Lock size={28} className="text-muted-foreground" />
            </div>
            <h2 className="text-xl font-serif font-bold">Cidade Virtual</h2>
            <p className="text-muted-foreground text-sm">
              Cidade Virtual está disponível no plano Premium. Visualize o mapa interativo com todos os imóveis, análises por bairro e um analista de mercado integrado.
            </p>
            <button
              onClick={() => navigate('/settings')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              <Crown size={16} /> Fazer upgrade
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalImoveis = filteredImoveis.length;
  const totalBairros = new Set(imoveis.map((i) => i.bairro).filter(Boolean)).size;

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <Sidebar
        profile={profile}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewConversation={() => setActiveSessionId(null)}
        onSignOut={handleSignOut}
        isAdmin={isAdmin}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row min-w-0 h-screen overflow-hidden">
        {/* Left column — Map + Analytics */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <CidadeVirtualHeader
            totalImoveis={totalImoveis}
            totalBairros={totalBairros}
          />

          {/* Filters */}
          <div className="px-4 py-2 flex gap-2 flex-wrap border-b bg-card">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
                  activeFilter === f
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-muted-foreground border-border hover:border-primary/30'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Map + Analytics scroll area */}
          <div className="flex-1 overflow-y-auto">
            <CidadeVirtualMap
              imoveis={filteredImoveis}
              center={mapCenter}
              zoom={mapZoom}
            />
            <CidadeVirtualAnalytics
              bairrosStats={bairrosStats}
              onBairroClick={handleBairroClick}
            />
          </div>
        </div>

        {/* Right column — Chat (hidden on mobile) */}
        <div className="hidden lg:flex w-[340px] shrink-0 border-l flex-col h-full">
          <CidadeVirtualChat user={user} profile={profile} />
        </div>

        {/* Mobile chat FAB */}
        <button
          onClick={() => setShowMobileChat(true)}
          className="lg:hidden fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:opacity-90 transition-opacity"
        >
          <MessageSquare size={22} />
        </button>

        {/* Mobile chat modal */}
        {showMobileChat && (
          <div className="lg:hidden fixed inset-0 z-50 bg-background flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold text-sm">Analista de Mercado</h3>
              <button onClick={() => setShowMobileChat(false)} className="p-1 hover:bg-muted rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <CidadeVirtualChat user={user} profile={profile} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
