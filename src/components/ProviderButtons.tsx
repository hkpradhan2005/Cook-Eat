import { useState } from 'react';
import { View } from 'react-native';
import { signInWithProvider } from '../lib/auth';
import { Notice, SecondaryButton } from './ui';

// Google sign-in goes through Supabase Auth. Facebook sign-in is on hold
// (see SETUP.md); the helper in src/lib/auth.ts blocks it, so no Facebook
// button is rendered here. If the provider has not been enabled in the
// Supabase dashboard yet, the error is shown in plain words instead of
// failing silently.
export function ProviderButtons({ disabled }: { disabled?: boolean }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'google' | null>(null);

  async function handlePress(provider: 'google') {
    setError('');
    setBusy(provider);
    const result = await signInWithProvider(provider);
    setBusy(null);
    if (result.error) setError(result.error);
    // On success the browser redirects back to the app (web) or the
    // deep link returns to it (native); there is nothing else to do.
  }

  return (
    <View>
      <Notice kind="error" message={error} />
      <SecondaryButton
        title={busy === 'google' ? 'Opening Google…' : 'Continue with Google'}
        onPress={() => void handlePress('google')}
        disabled={disabled || busy !== null}
      />

    </View>
  );
}
