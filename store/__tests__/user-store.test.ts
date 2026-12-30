import { chain, called } from '../../test/supabase-chain';
import * as authUtils from '../../lib/auth-utils';
import { getCurrentUser, supabase } from '../../lib/supabase';
import type { Profile } from '../../lib/types';
import { useUserStore } from '../userStore';

jest.mock('../../lib/auth-utils', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  signUp: jest.fn(),
  updatePassword: jest.fn(),
  uploadAvatar: jest.fn(),
}));

const unsubscribe = jest.fn();
jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: { getSession: jest.fn(), onAuthStateChange: jest.fn() },
    from: jest.fn(),
  },
  getCurrentUser: jest.fn(),
}));

const profile: Profile = {
  id: 'u1',
  email: 'demo@habits.test',
  username: 'tanvir',
  full_name: 'Tanvir Ahmed',
  avatar_url: null,
  xp: 2340,
  level: 5,
  current_streak: 19,
  longest_streak: 24,
  timezone: 'Asia/Dhaka',
  expo_push_token: null,
  created_at: '2026-10-11T00:00:00Z',
  updated_at: '2026-12-30T00:00:00Z',
};

const state = () => useUserStore.getState();
const mocked = <T>(fn: T) => fn as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mocked(supabase.auth.onAuthStateChange).mockReturnValue({
    data: { subscription: { unsubscribe } },
  });
  useUserStore.setState({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    isRecovering: false,
    error: null,
  });
});

describe('initialize', () => {
  it('restores a saved session and returns the unsubscribe', async () => {
    mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { user: { id: 'u1' } } },
      error: null,
    });
    mocked(getCurrentUser).mockResolvedValue(profile);

    const stop = await state().initialize();

    expect(state()).toMatchObject({ user: profile, isAuthenticated: true, isLoading: false });
    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('stays signed out without a session', async () => {
    mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null });
    await state().initialize();
    expect(state()).toMatchObject({ user: null, isAuthenticated: false, isLoading: false });
    expect(getCurrentUser).not.toHaveBeenCalled();
  });

  it('keeps the error when the session cannot be read', async () => {
    mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: null },
      error: new Error('storage broken'),
    });
    await state().initialize();
    expect(state()).toMatchObject({
      isLoading: false,
      isAuthenticated: false,
      error: 'storage broken',
    });
  });

  it('flags a password recovery and clears everything on sign out', async () => {
    mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: null }, error: null });
    await state().initialize();
    const listener = mocked(supabase.auth.onAuthStateChange).mock.calls[0][0];

    listener('PASSWORD_RECOVERY', null);
    expect(state().isRecovering).toBe(true);

    useUserStore.setState({ user: profile, isAuthenticated: true });
    listener('SIGNED_OUT', null);
    expect(state()).toMatchObject({ user: null, isAuthenticated: false, isRecovering: false });
  });
});

describe('actions', () => {
  it('signs in with a trimmed email and does not touch the launch flag', async () => {
    useUserStore.setState({ isLoading: false });
    mocked(authUtils.signIn).mockResolvedValue({});
    await state().login(' demo@habits.test ', 'habitdemo123');
    expect(authUtils.signIn).toHaveBeenCalledWith('demo@habits.test', 'habitdemo123');
    expect(state().isLoading).toBe(false);
  });

  it('stores a sign-in error and rethrows', async () => {
    mocked(authUtils.signIn).mockRejectedValue(new Error('Invalid login credentials'));
    await expect(state().login('a@b.co', 'x')).rejects.toThrow('Invalid login credentials');
    expect(state().error).toBe('Invalid login credentials');
  });

  it('reports whether sign up needs an email confirmation', async () => {
    mocked(authUtils.signUp)
      .mockResolvedValueOnce({ session: null })
      .mockResolvedValueOnce({ session: {} });
    await expect(state().register('a@b.co', 'password123', ' Nusrat ')).resolves.toBe(true);
    expect(authUtils.signUp).toHaveBeenCalledWith('a@b.co', 'password123', {
      name: 'Nusrat',
      timezone: expect.any(String),
    });
    await expect(state().register('b@b.co', 'password123')).resolves.toBe(false);
  });

  it('saves profile changes and explains a taken username', async () => {
    useUserStore.setState({ user: profile });
    const ok = chain({ data: { ...profile, full_name: 'Tanvir A.' } });
    mocked(supabase.from).mockReturnValueOnce(ok);
    await state().updateProfile({ full_name: 'Tanvir A.' });
    expect(called(ok, 'update')).toEqual([[{ full_name: 'Tanvir A.' }]]);
    expect(called(ok, 'eq')).toEqual([['id', 'u1']]);
    expect(state().user?.full_name).toBe('Tanvir A.');

    mocked(supabase.from).mockReturnValueOnce(
      chain({ error: { code: '23505', message: 'duplicate key' } })
    );
    await expect(state().updateProfile({ username: 'nusrat' })).rejects.toThrow(
      'That username is taken'
    );
  });

  it('uploads an avatar and saves its URL on the profile', async () => {
    useUserStore.setState({ user: profile });
    mocked(authUtils.uploadAvatar).mockResolvedValue('https://cdn/u1/avatar.jpg');
    const update = chain({ data: { ...profile, avatar_url: 'https://cdn/u1/avatar.jpg' } });
    mocked(supabase.from).mockReturnValue(update);

    await state().changeAvatar({
      data: new ArrayBuffer(1),
      contentType: 'image/jpeg',
      extension: 'jpg',
    });

    expect(authUtils.uploadAvatar).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({ extension: 'jpg' })
    );
    expect(called(update, 'update')).toEqual([[{ avatar_url: 'https://cdn/u1/avatar.jpg' }]]);
    expect(state().user?.avatar_url).toBe('https://cdn/u1/avatar.jpg');
  });

  it('refreshes xp after a check-in only when signed in', async () => {
    await state().refreshProfile();
    expect(getCurrentUser).not.toHaveBeenCalled();

    useUserStore.setState({ user: profile });
    mocked(getCurrentUser).mockResolvedValue({ ...profile, xp: 2350 });
    await state().refreshProfile();
    expect(state().user?.xp).toBe(2350);
  });
});
