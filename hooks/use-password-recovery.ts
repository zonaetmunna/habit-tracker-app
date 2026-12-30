import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';

import { parseAuthRedirect } from '~/lib/auth-redirect';
import { supabase } from '~/lib/supabase';

type RecoveryState = 'checking' | 'ready' | 'invalid';

// Turns the reset link into a session. On web supabase-js reads the URL itself
// (detectSessionInUrl); in the phone app the deep link carries the tokens.
export function usePasswordRecovery() {
  const url = Linking.useLinkingURL();
  const [state, setState] = useState<RecoveryState>('checking');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const finish = (next: RecoveryState, text: string | null = null) => {
      if (!cancelled) {
        setState(next);
        setMessage(text);
      }
    };

    (async () => {
      const redirect = parseAuthRedirect(
        url ?? (typeof window !== 'undefined' ? window.location?.href : null)
      );
      if (redirect?.kind === 'error') return finish('invalid', redirect.message);
      if (redirect?.kind === 'tokens') {
        const { error } = await supabase.auth.setSession({
          access_token: redirect.accessToken,
          refresh_token: redirect.refreshToken,
        });
        return finish(error ? 'invalid' : 'ready', error?.message ?? null);
      }
      if (redirect?.kind === 'code') {
        const { error } = await supabase.auth.exchangeCodeForSession(redirect.code);
        return finish(error ? 'invalid' : 'ready', error?.message ?? null);
      }
      const { data } = await supabase.auth.getSession();
      finish(
        data.session ? 'ready' : 'invalid',
        data.session ? null : 'Open the link from the reset email again.'
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { state, message };
}
