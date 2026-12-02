import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '../src/lib/AuthContext';
import { Loading } from '../src/components/ui';

// Screens that are reachable without being signed in.
const AUTH_SCREENS = ['sign-in', 'sign-up', 'forgot-password', 'forgot-username', 'reset-password'];

function RootLayoutNav() {
  const { session, loading, passwordRecovery } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const current = segments[0] ?? '';
    if (passwordRecovery) {
      if (current !== 'reset-password') router.replace('/reset-password');
      return;
    }
    if (!session && !AUTH_SCREENS.includes(current)) {
      router.replace('/sign-in');
    } else if (session && (AUTH_SCREENS.includes(current) || current === '')) {
      router.replace('/profile');
    }
  }, [session, loading, passwordRecovery, segments, router]);

  if (loading) return <Loading />;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Forgot password' }} />
      <Stack.Screen name="forgot-username" options={{ title: 'Forgot username' }} />
      <Stack.Screen name="reset-password" options={{ title: 'Set a new password' }} />
      <Stack.Screen name="profile" options={{ title: 'Your account' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
