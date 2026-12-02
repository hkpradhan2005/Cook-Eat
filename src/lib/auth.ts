import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { completeNativeAuth } from './native-auth';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';

export type SessionInfo = { user: User | null; session: Session | null };
export type AuthResult<T> = { data: T | null; error: string | null };

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

// Use safe messages instead of leaking unknown server details. Auth endpoint
// anti-enumeration behaviour must also be verified on the deployed backend.
export function friendlyError(error: unknown): string | null {
  if (!error) return null;
  if (!isSupabaseConfigured) {
    return 'Sign-in is not set up yet — please try again later.';
  }
  const lower = messageOf(error).toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'That email or password is incorrect. Check them and try again, or reset your password.';
  }
  if (lower.includes('user already registered') || lower.includes('user already exists')) {
    return 'Check your email for next steps, or try signing in or resetting your password.';
  }
  if (lower.includes('provider') && (lower.includes('not enabled') || lower.includes('unsupported'))) {
    return 'This sign-in method is temporarily unavailable. Please try again later.';
  }
  if (lower.includes('rate') || lower.includes('too many')) {
    return 'Too many requests. Please wait before trying again.';
  }
  if (lower.includes('expired') || lower.includes('link is invalid')) {
    return 'That link has expired or is no longer valid. Request a new one.';
  }
  if (lower.includes('password should be at least')) {
    return 'The password must be at least 6 characters.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirm your email first — check your inbox for the confirmation link, then sign in.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('fetch failed')) {
    return 'Could not reach the sign-in service. Check your connection and try again.';
  }
  return 'Unable to complete sign-in. Please try again.';
}

function notConfigured<T>(): AuthResult<T> {
  return {
    data: null,
    error: 'Sign-in is not set up yet — please try again later.',
  };
}

// An already-registered address must be indistinguishable from a new
// registration: the caller shows the same confirmation notice either way,
// so the sign-up screen cannot be used to probe which addresses have
// accounts (see issue #17).
function isAlreadyRegistered(error: unknown): boolean {
  const lower = messageOf(error).toLowerCase();
  return lower.includes('user already registered') || lower.includes('user already exists');
}

export async function signUp(email: string, password: string): Promise<AuthResult<SessionInfo>> {
  if (!isSupabaseConfigured) return notConfigured();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: Linking.createURL('/profile') },
    });
    if (error) {
      if (isAlreadyRegistered(error)) return { data: { user: null, session: null }, error: null };
      return { data: null, error: friendlyError(error) };
    }
    return { data: { user: data.user, session: data.session }, error: null };
  } catch (error) {
    if (isAlreadyRegistered(error)) return { data: { user: null, session: null }, error: null };
    return { data: null, error: friendlyError(error) };
  }
}

export async function signIn(email: string, password: string): Promise<AuthResult<SessionInfo>> {
  if (!isSupabaseConfigured) return notConfigured();
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { data: null, error: friendlyError(error) };
    return { data: { user: data.user, session: data.session }, error: null };
  } catch (error) {
    return { data: null, error: friendlyError(error) };
  }
}

export async function signOut(): Promise<AuthResult<null>> {
  try {
    const { error } = await supabase.auth.signOut();
    return { data: null, error: friendlyError(error) };
  } catch (error) {
    return { data: null, error: friendlyError(error) };
  }
}

// Use the provider's recovery endpoint without looking up account existence.
// Live expiry, rate-limit and provider-only behaviour remain integration gates.
export async function resetPassword(email: string): Promise<AuthResult<null>> {
  if (!isSupabaseConfigured) return notConfigured();
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: Linking.createURL('/reset-password'),
    });
    if (error) return { data: null, error: friendlyError(error) };
    return { data: null, error: null };
  } catch (error) {
    return { data: null, error: friendlyError(error) };
  }
}

// Forgot username (FR-12): the username is the sign-in email, so there
// is no separate username to look up. The recovery path is to try the
// email addresses the person might have used; a recovery email is sent
// when an account exists for the address, and the caller always shows
// the same message either way. Google/Facebook-only accounts have no
// password here and must use their provider's own recovery.
export async function sendUsernameRecovery(email: string): Promise<AuthResult<null>> {
  return resetPassword(email);
}

// Facebook is deliberately unavailable while the owner has it on hold.
export async function signInWithProvider(provider: 'google' | 'facebook'): Promise<AuthResult<null>> {
  if (provider === 'facebook') return { data: null, error: 'Facebook sign-in is currently on hold.' };
  if (!isSupabaseConfigured) return notConfigured();
  try {
    const redirectTo = Linking.createURL('/profile');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo, skipBrowserRedirect: Platform.OS !== 'web' },
    });
    if (error) return { data: null, error: friendlyError(error) };
    if (Platform.OS !== 'web') {
      if (!data.url) return { data: null, error: 'Could not start Google sign-in. Please try again.' };
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success') return { data: null, error: 'Sign-in was cancelled. You can try again.' };
      const callback = await completeNativeAuth(result.url);
      if (callback.error || !callback.handled) {
        return { data: null, error: callback.error ?? 'The sign-in response was incomplete. Please try again.' };
      }
    }
    return { data: null, error: null };
  } catch (error) {
    return { data: null, error: friendlyError(error) };
  }
}

export async function updatePassword(newPassword: string): Promise<AuthResult<User>> {
  if (!isSupabaseConfigured) return notConfigured();
  try {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { data: null, error: friendlyError(error) };
    return { data: data.user, error: null };
  } catch (error) {
    return { data: null, error: friendlyError(error) };
  }
}
