import * as Linking from 'expo-linking';
import { createAuthLinkHandler } from './auth-links';
import { supabase } from './supabase';

export const completeNativeAuth = createAuthLinkHandler(
  (tokens) => supabase.auth.setSession(tokens),
  [Linking.createURL('/profile'), Linking.createURL('/reset-password')],
);
