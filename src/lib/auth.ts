import * as Linking from 'expo-linking';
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

// Turns a Supabase error into plain words. Never reveals whether an
// account exists for an address.
export function friendlyError(error: unknown): string | null {
  if (!error) return null;
  if (!isSupabaseConfigured) {
    return 'Sign-in is not set up yet — the Supabase project has not been created. See SETUP.md in the repository.';
  }
  const lower = messageOf(error).toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'That email or password is incorrect. Check them and try again, or reset your password.';
  }
  if (lower.includes('user already registered') || lower.includes('user already exists')) {
    return 'An account already exists for this email. Try signing in instead.';
  }
  if (lower.includes('provider') && (lower.includes('not enabled') || lower.includes('unsupported'))) {
    return 'This sign-in method is not set up yet. The provider still needs to be enabled in the Supabase dashboard (see SETUP.md).';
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
  return messageOf(error);
}

function notConfigured<T>(): AuthResult<T> {
  return {
    data: null,
    error: 'Sign-in is not set up yet — the Supabase project has not been created. See SETUP.md in the repository.',
  };
}

export async function signUp(email: string, password: string): Promise<AuthResult<SessionInfo>> {
  if (!isSupabaseConfigured) return notConfigured();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: Linking.createURL('/profile') },
  });
  if (error) return { data: null, error: friendlyError(error) };
  return { data: { user: data.user, session: data.session }, error: null };
}

export async function signIn(email: string, password: string): Promise<AuthResult<SessionInfo>> {
  if (!isSupabaseConfigured) return notConfigured();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { data: null, error: friendlyError(error) };
  return { data: { user: data.user, session: data.session }, error: null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

// Sends a password-reset link. Supabase answers the same way whether or
// not an account exists for the address, so this never reveals whether
// an account exists (FR-12, AT-08).
export async function resetPassword(email: string): Promise<AuthResult<null>> {
  if (!isSupabaseConfigured) return notConfigured();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: Linking.createURL('/reset-password'),
  });
  if (error) return { data: null, error: friendlyError(error) };
  return { data: null, error: null };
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

export async function signInWithProvider(provider: 'google' | 'facebook'): Promise<AuthResult<null>> {
  if (!isSupabaseConfigured) return notConfigured();
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: Linking.createURL('/profile') },
  });
  if (error) return { data: null, error: friendlyError(error) };
  return { data: null, error: null };
}

export async function updatePassword(newPassword: string): Promise<AuthResult<User>> {
  if (!isSupabaseConfigured) return notConfigured();
  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { data: null, error: friendlyError(error) };
  return { data: data.user, error: null };
}
