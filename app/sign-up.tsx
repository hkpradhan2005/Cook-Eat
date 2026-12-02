import { Link } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { ProviderButtons } from '../src/components/ProviderButtons';
import { Field, Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { isValidEmail, signUp } from '../src/lib/auth';
import { isSupabaseConfigured } from '../src/lib/supabase';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSignUp() {
    setError('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('The password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    const result = await signUp(email, password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!result.data?.session) {
      // Email confirmation is on: the account exists but the person
      // must confirm it before signing in.
      setConfirmationSent(true);
    }
    // If a session came back, the layout sends the user to /profile.
  }

  return (
    <Screen>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>One account for Cook &amp; Eat — the same account works with email, Google or Facebook.</Text>
      {!isSupabaseConfigured ? (
        <Notice
          kind="info"
          message="Sign-up is not set up yet — the Supabase project has not been created. See SETUP.md in the repository."
        />
      ) : null}
      {confirmationSent ? (
        <Notice
          kind="success"
          message="Check your email — we sent a confirmation link. Sign in after confirming your address."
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
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        textContentType="newPassword"
        placeholder="At least 6 characters"
      />
      <Field
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        textContentType="newPassword"
        placeholder="Repeat your password"
      />
      <PrimaryButton
        title={busy ? 'Creating account…' : 'Create account'}
        onPress={() => void handleSignUp()}
        disabled={busy || !isSupabaseConfigured}
      />
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>
      <ProviderButtons disabled={!isSupabaseConfigured} />
      <View style={styles.linkRow}>
        <Text style={styles.body}>Already have an account?</Text>
        <Link href="/sign-in">
          <Text style={styles.link}>Sign in</Text>
        </Link>
      </View>
    </Screen>
  );
}
