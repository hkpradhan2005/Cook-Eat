// Framework-independent native callback handling. Never accept tokens from an
// unrelated URL, and do not consume a callback twice when both Linking and the
// system browser report it.
export type CallbackResult = { recovery: boolean; handled: boolean; error: string | null };
type SessionSetter = (tokens: { access_token: string; refresh_token: string }) => Promise<{ error: unknown }>;
const invalid = 'That sign-in link is invalid or has expired. Request a new link and try again.';
const codeFlow = 'That sign-in link uses a code-based flow. Please try signing in again.';

export function createAuthLinkHandler(setSession: SessionSetter, allowedUrls: string[]) {
  let lastUrl = '';
  let lastRequest: Promise<CallbackResult> | undefined;
  return (url: string): Promise<CallbackResult> => {
    if (url === lastUrl && lastRequest) return lastRequest;
    lastUrl = url;
    lastRequest = (async () => {
      try {
        const parsed = new URL(url);
        const allowed = allowedUrls.some((candidate) => {
          const expected = new URL(candidate);
          return parsed.protocol === expected.protocol && parsed.host === expected.host &&
            parsed.pathname === expected.pathname;
        });
        if (!allowed) return { recovery: false, handled: false, error: null };
        const params = new URLSearchParams(parsed.hash.slice(1));
        if (params.has('error') || params.has('error_code') || parsed.searchParams.has('error')) {
          return { recovery: false, handled: true, error: invalid };
        }
        // A ?code= callback is a PKCE response, which this handler does
        // not consume (the client pins the implicit flow — see
        // src/lib/supabase.ts). Fail with a clear error instead of the
        // misleading "incomplete response" the caller would otherwise
        // produce (see issue #18).
        if (parsed.searchParams.has('code')) {
          return { recovery: false, handled: true, error: codeFlow };
        }
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');
        if (!access_token || !refresh_token) {
          return { recovery: false, handled: false, error: null };
        }
        const { error } = await setSession({ access_token, refresh_token });
        return { recovery: !error && params.get('type') === 'recovery', handled: true, error: error ? invalid : null };
      } catch {
        return { recovery: false, handled: true, error: invalid };
      }
    })();
    const request = lastRequest;
    // Clear the cache once the request settles: concurrent duplicate
    // deliveries still share the one in-flight request, but a later
    // delivery of the same URL re-validates instead of returning a stale
    // cached success (a consumed single-use link must not keep reporting
    // success after sign-out — see issue #21).
    void request.then(() => {
      if (lastRequest === request) {
        lastUrl = '';
        lastRequest = undefined;
      }
    });
    return request;
  };
}

export function recoveryAfterAuthEvent(current: boolean, event: string, hasSession: boolean): boolean {
  if (!hasSession || event === 'SIGNED_OUT') return false;
  return event === 'PASSWORD_RECOVERY' || current;
}
