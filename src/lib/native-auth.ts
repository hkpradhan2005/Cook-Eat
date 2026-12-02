import * as Linking from 'expo-linking';
import { createAuthLinkHandler } from './auth-links';
import { supabase } from './supabase';

// The handler only accepts callbacks to these exact URLs, and
// signInWithProvider redirects to createURL('/profile') — keep both sides
// derived from the same createURL calls so they cannot drift (see issue
// #19). Exported so the integration test can assert the redirect the app
// actually uses is one of the URLs the handler accepts.
export const nativeCallbackUrls = [Linking.createURL('/profile'), Linking.createURL('/reset-password')];

export const completeNativeAuth = createAuthLinkHandler(
  (tokens) => supabase.auth.setSession(tokens),
  nativeCallbackUrls,
);
