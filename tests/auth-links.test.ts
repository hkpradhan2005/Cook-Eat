import { describe, expect, it, vi } from 'vitest';
import { createAuthLinkHandler, recoveryAfterAuthEvent } from '../src/lib/auth-links';
const callback = 'cookeat:///reset-password';
const tokens = '#access_token=access&refresh_token=refresh&type=recovery';
describe('native callbacks', () => {
  it('sets a recovery session once when Linking and the browser deliver the same URL', async () => {
    const setter = vi.fn().mockResolvedValue({ error: null });
    const receive = createAuthLinkHandler(setter, [callback]);
    const results = await Promise.all([receive(callback + tokens), receive(callback + tokens)]);
    expect(setter).toHaveBeenCalledTimes(1);
    expect(setter).toHaveBeenCalledWith({ access_token: 'access', refresh_token: 'refresh' });
    expect(results).toEqual([{ recovery: true, handled: true, error: null }, { recovery: true, handled: true, error: null }]);
  });
  it.each(['https://evil.example/reset-password', 'cookeat:///wrong', 'other:///reset-password'])('ignores tokens on unrelated URL %s', async (url) => {
    const setter = vi.fn();
    expect((await createAuthLinkHandler(setter, [callback])(url + tokens)).handled).toBe(false);
    expect(setter).not.toHaveBeenCalled();
  });
  it('does not accept a half-populated response', async () => {
    const setter = vi.fn();
    expect((await createAuthLinkHandler(setter, [callback])(callback + '#access_token=access')).handled).toBe(false);
    expect(setter).not.toHaveBeenCalled();
  });
  it.each([false, true])('does not enter recovery when session validation fails (throws=%s)', async (throws) => {
    const setter = throws ? vi.fn().mockRejectedValue(new Error('offline')) : vi.fn().mockResolvedValue({ error: new Error('expired') });
    const result = await createAuthLinkHandler(setter, [callback])(callback + tokens);
    expect(result.recovery).toBe(false);
    expect(result.error).toBeTruthy();
  });
  it('reports provider errors without exposing their raw details', async () => {
    const setter = vi.fn();
    const result = await createAuthLinkHandler(setter, [callback])(callback + '#error=access_denied&error_description=secret');
    expect(result.error).not.toContain('secret');
    expect(setter).not.toHaveBeenCalled();
  });
  it('permits retry after a transient callback failure', async () => {
    const setter = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ error: null });
    const receive = createAuthLinkHandler(setter, [callback]);
    expect((await receive(callback + tokens)).error).toBeTruthy();
    expect((await receive(callback + tokens)).recovery).toBe(true);
    expect(setter).toHaveBeenCalledTimes(2);
  });
  it('re-validates a callback delivered again after the first settles', async () => {
    // A consumed single-use link must not keep reporting success: once
    // the first delivery has settled, a second delivery re-validates
    // instead of returning the cached success (see issue #21).
    const setter = vi.fn().mockResolvedValue({ error: null });
    const receive = createAuthLinkHandler(setter, [callback]);
    const first = await receive(callback + tokens);
    expect(first).toEqual({ recovery: true, handled: true, error: null });
    expect(setter).toHaveBeenCalledTimes(1);
    const second = await receive(callback + tokens);
    expect(second).toEqual({ recovery: true, handled: true, error: null });
    expect(setter).toHaveBeenCalledTimes(2);
  });
  it('returns a clear error for a code-based (PKCE) callback instead of treating it as implicit', async () => {
    // The client pins the implicit flow (see src/lib/supabase.ts), so a
    // ?code= callback is a flow mismatch, not an incomplete response
    // (see issue #18).
    const setter = vi.fn();
    const result = await createAuthLinkHandler(setter, [callback])(callback + '?code=abc123');
    expect(result.handled).toBe(true);
    expect(result.error).toMatch(/code-based flow/);
    expect(setter).not.toHaveBeenCalled();
  });
  it('normal sign-in does not enter recovery' , async () => {
    expect((await createAuthLinkHandler(vi.fn().mockResolvedValue({ error: null }), [callback])(callback + tokens.replace('type=recovery', 'type=signup'))).recovery).toBe(false);
  });
});
describe('recovery lifecycle', () => {
  it('clears recovery on sign-out and loss of session', () => {
    expect(recoveryAfterAuthEvent(true, 'SIGNED_OUT', false)).toBe(false);
    expect(recoveryAfterAuthEvent(true, 'TOKEN_REFRESHED', false)).toBe(false);
    expect(recoveryAfterAuthEvent(false, 'PASSWORD_RECOVERY', true)).toBe(true);
    expect(recoveryAfterAuthEvent(true, 'TOKEN_REFRESHED', true)).toBe(true);
    expect(recoveryAfterAuthEvent(false, 'SIGNED_IN', true)).toBe(false);
  });
});
