// Framework-independent native callback handling. Never accept tokens from an
// unrelated URL, and do not consume a callback twice when both Linking and the
// system browser report it.
export type CallbackResult = { recovery: boolean; handled: boolean; error: string | null };
type SessionSetter = (tokens: { access_token: string; refresh_token: string }) => Promise<{ error: unknown }>;
const invalid = 'That sign-in link is invalid or has expired. Request a new link and try again.';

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
    // A transport failure must not permanently poison retries of the same link.
    void request.then((result) => {
      if (result.error && lastRequest === request) {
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
