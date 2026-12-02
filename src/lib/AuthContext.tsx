import * as Linking from 'expo-linking';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

type AuthState = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  // True while the app is handling a password-recovery link, so the
  // user is sent to the set-a-new-password screen instead of signing
  // straight in.
  passwordRecovery: boolean;
  clearPasswordRecovery: () => void;
};

const AuthContext = createContext<AuthState>({
  session: null,
  user: null,
  loading: true,
  passwordRecovery: false,
  clearPasswordRecovery: () => {},
});

// Handles a Supabase auth link that arrived as a deep link (native only).
// On web, Supabase detects the session in the URL itself. The link
// carries its tokens in the URL fragment, e.g.
// cookeat://reset-password#access_token=...&refresh_token=...&type=recovery
async function handleAuthUrl(url: string, onRecovery: () => void): Promise<void> {
  if (!url.includes('#')) return;
  const hash = url.split('#')[1] ?? '';
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  const type = params.get('type');
  if (!accessToken || !refreshToken) return;
  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (!error && type === 'recovery') onRecovery();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        setLoading(false);
      })
      .catch(() => {
        // Unreachable backend (e.g. Supabase not configured yet).
        setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
    });

    // Native deep links only — on web Supabase handles the URL itself.
    let urlSubscription: { remove: () => void } | null = null;
    if (Platform.OS !== 'web') {
      urlSubscription = Linking.addEventListener('url', ({ url }) => {
        void handleAuthUrl(url, () => setPasswordRecovery(true));
      });
      void Linking.getInitialURL().then((url) => {
        if (url) void handleAuthUrl(url, () => setPasswordRecovery(true));
      });
    }

    return () => {
      listener.subscription.unsubscribe();
      urlSubscription?.remove();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        passwordRecovery,
        clearPasswordRecovery: () => setPasswordRecovery(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
