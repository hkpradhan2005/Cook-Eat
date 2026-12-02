import { useState } from 'react';
import { View } from 'react-native';
import { signInWithProvider } from '../lib/auth';
import { Notice, SecondaryButton } from './ui';

// Google and Facebook sign-in go through Supabase Auth. If the provider
// has not been enabled in the Supabase dashboard yet, the error is
// shown in plain words instead of failing silently.
export function ProviderButtons({ disabled }: { disabled?: boolean }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'google' | 'facebook' | null>(null);

  async function handlePress(provider: 'google' | 'facebook') {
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
      <SecondaryButton
        title={busy === 'facebook' ? 'Opening Facebook…' : 'Continue with Facebook'}
        onPress={() => void handlePress('facebook')}
        disabled={disabled || busy !== null}
      />
    </View>
  );
}
