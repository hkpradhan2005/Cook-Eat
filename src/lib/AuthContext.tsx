import * as Linking from 'expo-linking';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { completeNativeAuth } from './native-auth';
import { recoveryAfterAuthEvent } from './auth-links';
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  useEffect(() => {
    let active = true;
    let eventVersion = 0;
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      eventVersion += 1;
      setSession(nextSession);
      setPasswordRecovery((current) => recoveryAfterAuthEvent(current, event, !!nextSession));
    });

    async function receive(url: string) {
      const result = await completeNativeAuth(url);
      if (active && result.recovery) setPasswordRecovery(true);
    }

    // Restore before routing. A stale getSession result must not overwrite a
    // newer sign-out/recovery event while initial deep links are being read.
    const initialVersion = eventVersion;
    void (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (active && initialVersion === eventVersion) setSession(data.session);
        if (Platform.OS !== 'web') {
          const url = await Linking.getInitialURL();
          if (url) await receive(url);
        }
      } finally {
        if (active) setLoading(false);
      }
    })().catch(() => { if (active) setLoading(false); });

    const urlSubscription = Platform.OS === 'web' ? null : Linking.addEventListener('url', ({ url }) => {
      void receive(url);
    });
    const refreshSubscription = Platform.OS === 'web' ? null : AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    if (Platform.OS !== 'web' && AppState.currentState === 'active') supabase.auth.startAutoRefresh();

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      urlSubscription?.remove();
      refreshSubscription?.remove();
      if (Platform.OS !== 'web') supabase.auth.stopAutoRefresh();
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
