import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  configured: true, platform: { OS: 'android' },
  auth: { signInWithOAuth: vi.fn(), signInWithPassword: vi.fn(), signUp: vi.fn(), resetPasswordForEmail: vi.fn(), signOut: vi.fn(), updateUser: vi.fn() },
  browser: vi.fn(), complete: vi.fn(),
}));
vi.mock('../src/lib/supabase', () => ({ get isSupabaseConfigured() { return mocks.configured; }, supabase: { auth: mocks.auth } }));
vi.mock('react-native', () => ({ Platform: mocks.platform }));
vi.mock('expo-linking', () => ({ createURL: (path: string) => 'cookeat://' + path }));
vi.mock('expo-web-browser', () => ({ openAuthSessionAsync: mocks.browser }));
vi.mock('../src/lib/native-auth', () => ({ completeNativeAuth: mocks.complete }));
import { friendlyError, resetPassword, signIn, signInWithProvider, signOut, signUp, updatePassword } from '../src/lib/auth';
beforeEach(() => { vi.resetAllMocks(); mocks.configured = true; mocks.platform.OS = 'android'; });
describe('provider sign-in', () => {
  it('opens the native system browser and consumes its validated callback', async () => {
    mocks.auth.signInWithOAuth.mockResolvedValue({ data: { url: 'https://project.supabase.co/auth/v1/authorize' }, error: null });
    mocks.browser.mockResolvedValue({ type: 'success', url: 'cookeat:///profile#tokens' });
    mocks.complete.mockResolvedValue({ handled: true, error: null });
    expect((await signInWithProvider('google')).error).toBeNull();
    expect(mocks.auth.signInWithOAuth).toHaveBeenCalledWith({ provider: 'google', options: { redirectTo: 'cookeat:///profile', skipBrowserRedirect: true } });
    expect(mocks.browser).toHaveBeenCalledWith('https://project.supabase.co/auth/v1/authorize', 'cookeat:///profile');
    expect(mocks.complete).toHaveBeenCalledWith('cookeat:///profile#tokens');
  });
  it('uses the browser redirect flow on web', async () => {
    mocks.platform.OS = 'web';
    mocks.auth.signInWithOAuth.mockResolvedValue({ data: { url: 'https://provider.example' }, error: null });
    expect((await signInWithProvider('google')).error).toBeNull();
    expect(mocks.auth.signInWithOAuth.mock.calls[0][0].options.skipBrowserRedirect).toBe(false);
    expect(mocks.browser).not.toHaveBeenCalled();
  });
  it('reports cancellation without claiming successful sign-in', async () => {
    mocks.auth.signInWithOAuth.mockResolvedValue({ data: { url: 'https://provider.example' }, error: null });
    mocks.browser.mockResolvedValue({ type: 'cancel' });
    expect((await signInWithProvider('google')).error).toMatch(/cancelled/);
    expect(mocks.complete).not.toHaveBeenCalled();
  });
  it('keeps Facebook on hold without making a request', async () => {
    expect((await signInWithProvider('facebook')).error).toMatch(/on hold/);
    expect(mocks.auth.signInWithOAuth).not.toHaveBeenCalled();
  });
});
describe('failure recovery', () => {
  it.each([
    ['signInWithPassword', () => signIn('a@example.com', 'password')],
    ['signUp', () => signUp('a@example.com', 'password')],
    ['resetPasswordForEmail', () => resetPassword('a@example.com')],
    ['updateUser', () => updatePassword('password')],
    ['signOut', () => signOut()],
    ['signInWithOAuth', () => signInWithProvider('google')],
  ] as const)('converts thrown %s errors into results so controls can recover', async (method, run) => {
    mocks.auth[method].mockRejectedValue(new Error('Failed to fetch'));
    expect((await run()).error).toMatch(/connection/);
  });
  it('returns sign-out errors instead of ignoring them', async () => {
    mocks.auth.signOut.mockResolvedValue({ error: new Error('Failed to fetch') });
    expect((await signOut()).error).toMatch(/connection/);
  });
  it('does not make auth requests with missing configuration', async () => {
    mocks.configured = false;
    expect((await signIn('a@example.com', 'password')).error).toMatch(/not set up/);
    expect(mocks.auth.signInWithPassword).not.toHaveBeenCalled();
  });
  it('does not expose account existence or raw server errors', () => {
    expect(friendlyError(new Error('User already registered'))).not.toMatch(/already exists/);
    expect(friendlyError(new Error('private internal details'))).not.toContain('private');
    expect(friendlyError(new Error('email rate limit exceeded'))).toMatch(/wait/);
  });
  it('normalises email and uses the recovery callback', async () => {
    mocks.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    expect((await resetPassword(' a@example.com ')).error).toBeNull();
    expect(mocks.auth.resetPasswordForEmail).toHaveBeenCalledWith('a@example.com', { redirectTo: 'cookeat:///reset-password' });
  });
});
