// Reads the session a Supabase email link (password reset) puts in the URL.
// Implicit flow: #access_token=...&refresh_token=...&type=recovery
// PKCE flow:     ?code=...
// Failure:       #error=access_denied&error_description=Email+link+is+invalid+or+has+expired

export type AuthRedirect =
  | { kind: 'tokens'; accessToken: string; refreshToken: string; type: string | null }
  | { kind: 'code'; code: string }
  | { kind: 'error'; message: string };

function params(part: string | undefined): URLSearchParams {
  return new URLSearchParams(part ?? '');
}

export function parseAuthRedirect(url: string | null | undefined): AuthRedirect | null {
  if (!url) return null;
  const [beforeHash, hash] = url.split('#', 2);
  const query = beforeHash.includes('?') ? beforeHash.slice(beforeHash.indexOf('?') + 1) : '';
  const fromHash = params(hash);
  const fromQuery = params(query);
  const get = (key: string) => fromHash.get(key) ?? fromQuery.get(key);

  const error = get('error_description') ?? get('error');
  if (error) return { kind: 'error', message: error.replace(/\+/g, ' ') };

  const accessToken = get('access_token');
  const refreshToken = get('refresh_token');
  if (accessToken && refreshToken) {
    return { kind: 'tokens', accessToken, refreshToken, type: get('type') };
  }

  const code = get('code');
  if (code) return { kind: 'code', code };
  return null;
}
