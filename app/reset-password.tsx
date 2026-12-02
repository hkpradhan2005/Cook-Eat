import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { useAuth } from '../src/lib/AuthContext';
import { Field, Notice, PrimaryButton, Screen, styles } from '../src/components/ui';
import { updatePassword } from '../src/lib/auth';

export default function ResetPassword() {
  const { session, passwordRecovery, clearPasswordRecovery } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setError('');
    if (password.length < 6) {
      setError('The password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    const result = await updatePassword(password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    clearPasswordRecovery();
    router.replace('/profile');
  }

  if (!passwordRecovery || !session) {
    return (
      <Screen>
        <Text style={styles.title}>Set a new password</Text>
        <Notice
          kind="info"
          message="This page is only for setting a new password after following a reset link. If you need a new link, request one from the forgot-password screen."
        />
        <PrimaryButton title="Go to sign in" onPress={() => router.replace('/sign-in')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Set a new password</Text>
      <Text style={styles.subtitle}>Choose a new password for your account. The reset link can only be used once.</Text>
      <Notice kind="error" message={error} />
      <Field
        label="New password"
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        textContentType="newPassword"
        placeholder="At least 6 characters"
      />
      <Field
        label="Confirm new password"
        value={confirm}
        onChangeText={setConfirm}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        textContentType="newPassword"
        placeholder="Repeat your new password"
      />
      <PrimaryButton
        title={busy ? 'Saving…' : 'Save new password'}
        onPress={() => void handleSubmit()}
        disabled={busy}
      />
    </Screen>
  );
}
