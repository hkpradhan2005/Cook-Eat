import { Link } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Field, Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { isValidEmail, resetPassword } from '../src/lib/auth';
import { isSupabaseConfigured } from '../src/lib/supabase';

export default function ForgotPassword() {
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
    const result = await resetPassword(email);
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
      <Text style={styles.title}>Forgot password</Text>
      <Text style={styles.subtitle}>Enter the email address you signed up with and we will send a reset link.</Text>
      {!isSupabaseConfigured ? (
        <Notice
          kind="info"
          message="Password reset is not set up yet — the Supabase project has not been created. See SETUP.md in the repository."
        />
      ) : null}
      {sent ? (
        <Notice
          kind="success"
          message="If an account exists for that email, a reset link is on its way. Check your inbox (and spam folder). The link expires, and it can only be used once."
        />
      ) : null}
      <Notice kind="error" message={error} />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      <PrimaryButton
        title={busy ? 'Sending…' : 'Send reset link'}
        onPress={() => void handleSubmit()}
        disabled={busy || !isSupabaseConfigured}
      />
      <Text style={styles.body}>
        If you signed up with Google or Facebook, there is no password to reset here — use your Google or
        Facebook account recovery instead.
      </Text>
      <View style={styles.linkRow}>
        <Link href="/sign-in">
          <Text style={styles.link}>Back to sign in</Text>
        </Link>
      </View>
    </Screen>
  );
}
