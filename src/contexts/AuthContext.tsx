import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, AuthError } from '@supabase/supabase-js';

interface Profile {
  id: string;
  user_id: string | null;
  full_name: string | null;
  plan: string | null;
  questions_used: number | null;
  questions_limit: number | null;
  phone: string | null;
  cpf: string | null;
  city: string | null;
  state: string | null;
  consent_privacy: boolean | null;
  consent_marketing: boolean | null;
  consent_cookies: boolean | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchProfile(userId: string, retries = 3): Promise<Profile | null> {
  for (let i = 0; i < retries; i++) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (data) return data;
    if (i < retries - 1) await new Promise(r => setTimeout(r, 600));
  }
  return null;
}

async function fetchIsAdmin(userId: string): Promise<boolean> {
  try {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin');
    return !!(data && data.length > 0);
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const initializedRef = useRef(false);
  const profileCacheRef = useRef<Map<string, Profile>>(new Map());
  const adminCacheRef = useRef<Map<string, boolean>>(new Map());

  const loadProfile = async (u: User) => {
    // Use cache first to avoid flicker on navigation
    const cached = profileCacheRef.current.get(u.id);
    if (cached) setProfile(cached);

    const cachedAdmin = adminCacheRef.current.get(u.id);
    if (cachedAdmin !== undefined) setIsAdmin(cachedAdmin);

    // Fetch in parallel
    const [p, admin] = await Promise.all([
      fetchProfile(u.id),
      fetchIsAdmin(u.id),
    ]);

    if (p) {
      profileCacheRef.current.set(u.id, p);
      setProfile(p);
    } else if (!cached) {
      setProfile(null);
    }

    adminCacheRef.current.set(u.id, admin);
    setIsAdmin(admin);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) await loadProfile(u);
      setLoading(false);
      initializedRef.current = true;
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!initializedRef.current) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await loadProfile(u);
      } else {
        setProfile(null);
        setIsAdmin(false);
        profileCacheRef.current.clear();
        adminCacheRef.current.clear();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    return { error };
  };

  const signOut = async () => {
    profileCacheRef.current.clear();
    adminCacheRef.current.clear();
    setProfile(null);
    setIsAdmin(false);
    setUser(null);
    await supabase.auth.signOut();
  };

  const refreshProfile = async () => {
    if (user) await loadProfile(user);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, signIn, signUp, signInWithGoogle, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
