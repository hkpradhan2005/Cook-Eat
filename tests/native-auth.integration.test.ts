import { beforeEach, describe, expect, it, vi } from 'vitest';

// Integration test for the real native callback wiring (issue #19): the
// real native-auth.ts and the real expo-linking createURL, with only the
// Supabase session setter and the system browser mocked.
//
// Real expo-linking needs the React Native __DEV__ global and the
// globalThis.expo runtime object at import time; plain vitest/node has
// neither, so stub the minimal runtime surface here. The
// ExponentConstants manifest mirrors app.json (scheme "cookeat") so the
// real createURL resolves the real scheme exactly as on a standalone
// device — the point of this test is that the URL the app redirects to
// is one the real handler accepts, not a value a mock invented.
vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.__DEV__ = false;
  g.expo = {
    EventEmitter: class {},
    NativeModule: class {},
    modules: {
      // createURL itself needs no native methods; Linking.ts only binds
      // the native module at import time for getInitialURL/useURL.
      ExpoLinking: { getLinkingURL: () => null, addListener: () => ({ remove: () => {} }) },
      ExponentConstants: {
        manifest: { scheme: 'cookeat', name: 'Cook & Eat', slug: 'cook-eat' },
        executionEnvironment: 'standalone',
        appOwnership: 'standalone',
      },
    },
  };
});

const mocks = vi.hoisted(() => ({
  platform: { OS: 'android' },
  signInWithOAuth: vi.fn(),
  setSession: vi.fn(),
  browser: vi.fn(),
}));

vi.mock('react-native', () => ({
  Platform: mocks.platform,
  NativeModules: {},
  TurboModuleRegistry: { get: () => null },
  Linking: {
    addEventListener: () => ({ remove: () => {} }),
    getInitialURL: async () => null,
    openURL: async () => {},
    sendIntent: async () => {},
  },
  NativeEventEmitter: class {
    addListener() { return { remove: () => {} }; }
    removeAllListeners() {}
  },
}));
vi.mock('expo-web-browser', () => ({ openAuthSessionAsync: mocks.browser }));
vi.mock('../src/lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { signInWithOAuth: mocks.signInWithOAuth, setSession: mocks.setSession } },
}));

import * as Linking from 'expo-linking';
import { signInWithProvider } from '../src/lib/auth';
import { completeNativeAuth, nativeCallbackUrls } from '../src/lib/native-auth';

beforeEach(() => {
  vi.resetAllMocks();
  mocks.platform.OS = 'android';
  mocks.setSession.mockResolvedValue({ error: null });
});

describe('native callback wiring (real expo-linking)', () => {
  it('the real createURL resolves the app scheme from the manifest', () => {
    expect(Linking.createURL('/profile')).toBe('cookeat:///profile');
    expect(Linking.createURL('/reset-password')).toBe('cookeat:///reset-password');
  });

  it('accepts a callback to the real /profile URL', async () => {
    const url = Linking.createURL('/profile') + '#access_token=profile-a&refresh_token=profile-r';
    const result = await completeNativeAuth(url);
    expect(result).toEqual({ recovery: false, handled: true, error: null });
    expect(mocks.setSession).toHaveBeenCalledWith({ access_token: 'profile-a', refresh_token: 'profile-r' });
  });

  it('sets recovery for a callback to the real /reset-password URL', async () => {
    const url =
      Linking.createURL('/reset-password') + '#access_token=reset-a&refresh_token=reset-r&type=recovery';
    const result = await completeNativeAuth(url);
    expect(result).toEqual({ recovery: true, handled: true, error: null });
    expect(mocks.setSession).toHaveBeenCalledWith({ access_token: 'reset-a', refresh_token: 'reset-r' });
  });

  it('signInWithProvider redirects to a URL the handler accepts', async () => {
    mocks.signInWithOAuth.mockResolvedValue({
      data: { url: 'https://project.supabase.co/auth/v1/authorize' },
      error: null,
    });
    mocks.browser.mockResolvedValue({
      type: 'success',
      url: Linking.createURL('/profile') + '#access_token=chain-a&refresh_token=chain-r',
    });
    const result = await signInWithProvider('google');
    expect(result.error).toBeNull();
    const redirectTo = mocks.signInWithOAuth.mock.calls[0][0].options.redirectTo as string;
    expect(redirectTo).toBe(Linking.createURL('/profile'));
    expect(nativeCallbackUrls).toContain(redirectTo);
    expect(mocks.setSession).toHaveBeenCalledWith({ access_token: 'chain-a', refresh_token: 'chain-r' });
  });
});
