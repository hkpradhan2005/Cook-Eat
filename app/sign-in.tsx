import { Link } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { ProviderButtons } from '../src/components/ProviderButtons';
import { Field, Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { isValidEmail, signIn } from '../src/lib/auth';
import { isSupabaseConfigured } from '../src/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSignIn() {
    setError('');
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.error) setError(result.error);
    // On success the layout sends the user to /profile.
  }

  return (
    <Screen>
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.subtitle}>Welcome back to Cook &amp; Eat.</Text>
      {!isSupabaseConfigured ? (
        <Notice
          kind="info"
          message="Sign-in is not set up yet — the Supabase project has not been created. See SETUP.md in the repository."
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
        textContentType="password"
        placeholder="Your password"
      />
      <PrimaryButton
        title={busy ? 'Signing in…' : 'Sign in'}
        onPress={() => void handleSignIn()}
        disabled={busy || !isSupabaseConfigured}
      />
      <View style={styles.linkRow}>
        <Link href="/forgot-password">
          <Text style={styles.link}>Forgot password?</Text>
        </Link>
        <Link href="/forgot-username">
          <Text style={styles.link}>Forgot username?</Text>
        </Link>
      </View>
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>
      <ProviderButtons disabled={!isSupabaseConfigured} />
      <View style={styles.linkRow}>
        <Text style={styles.body}>No account yet?</Text>
        <Link href="/sign-up">
          <Text style={styles.link}>Create one</Text>
        </Link>
      </View>
    </Screen>
  );
}
