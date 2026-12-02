import { useState } from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../src/lib/AuthContext';
import { Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { signOut } from '../src/lib/auth';

export default function Profile() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const provider =
    user && typeof user.app_metadata?.provider === 'string' ? user.app_metadata.provider : 'email';

  async function handleSignOut() {
    setBusy(true);
    setError('');
    const result = await signOut();
    if (result.error) setError(result.error);
    setBusy(false);
    // The layout sends the user back to /sign-in.
  }

  return (
    <Screen>
      <Text style={styles.title}>Your account</Text>
      <Text style={styles.subtitle}>You are signed in to Cook &amp; Eat.</Text>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Email</Text>
        <Text style={styles.rowValue}>{user?.email ?? '—'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Signed in with</Text>
        <Text style={styles.rowValue}>{provider}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Account ID</Text>
        <Text style={styles.rowValue}>{user?.id ? `${user.id.slice(0, 8)}…` : '—'}</Text>
      </View>
      <Notice kind="error" message={error} />
      <PrimaryButton title={busy ? 'Signing out…' : 'Sign out'} onPress={() => void handleSignOut()} disabled={busy} />
      <Notice kind="info" message="Phase 1 — sign-in only. Cook & Eat version 2.0.0." />
      <Text style={styles.footnote}>Recipes, pantry, the wheel and family sharing come in later phases.</Text>
    </Screen>
  );
}
