import { parseAuthRedirect } from '../auth-redirect';

describe('parseAuthRedirect', () => {
  it('reads implicit-flow tokens from the hash', () => {
    expect(
      parseAuthRedirect(
        'habit-tracker://reset-password#access_token=at&refresh_token=rt&expires_in=3600&type=recovery'
      )
    ).toEqual({ kind: 'tokens', accessToken: 'at', refreshToken: 'rt', type: 'recovery' });
  });

  it('reads a PKCE code from the query', () => {
    expect(
      parseAuthRedirect('https://habit-tracker-app-zonaetmunna.vercel.app/reset-password?code=abc')
    ).toEqual({
      kind: 'code',
      code: 'abc',
    });
  });

  it('reports an expired link', () => {
    expect(
      parseAuthRedirect(
        'http://localhost:8081/reset-password#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
      )
    ).toEqual({ kind: 'error', message: 'Email link is invalid or has expired' });
  });

  it('ignores URLs without auth data', () => {
    expect(parseAuthRedirect('habit-tracker://reset-password')).toBeNull();
    expect(parseAuthRedirect(null)).toBeNull();
  });
});
