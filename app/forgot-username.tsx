import { Link } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { ProviderButtons } from '../src/components/ProviderButtons';
import { Field, Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { isValidEmail, sendUsernameRecovery } from '../src/lib/auth';
import { isSupabaseConfigured } from '../src/lib/supabase';

export default function ForgotUsername() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setError('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    const result = await sendUsernameRecovery(email);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // The message is the same whether or not an account exists for the
    // address, so no one can probe which addresses have accounts.
    setSent(true);
  }

  return (
    <Screen>
      <Text style={styles.title}>Forgot username</Text>
      <Text style={styles.subtitle}>
        Your username is the email address you signed up with. There is no separate username to look up.
      </Text>
      {!isSupabaseConfigured ? (
        <Notice
          kind="info"
          message="Account recovery is not set up yet — the Supabase project has not been created. See SETUP.md in the repository."
        />
      ) : null}
      {sent ? (
        <Notice
          kind="success"
          message="If an account exists for that email, a recovery email is on its way. Check your inbox (and spam folder)."
        />
      ) : null}
      <Notice kind="error" message={error} />
      <Text style={styles.body}>
        Try each email address you might have used — the message you get is the same either way, so nothing here
        reveals whether an account exists.
      </Text>
      <Field
        label="Email address you might have used"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      <PrimaryButton
        title={busy ? 'Sending…' : 'Send recovery email'}
        onPress={() => void handleSubmit()}
        disabled={busy || !isSupabaseConfigured}
      />
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or sign in with</Text>
        <View style={styles.dividerLine} />
      </View>
      <ProviderButtons disabled={!isSupabaseConfigured} />
      <View style={styles.linkRow}>
        <Link href="/sign-in">
          <Text style={styles.link}>Back to sign in</Text>
        </Link>
      </View>
    </Screen>
  );
}
