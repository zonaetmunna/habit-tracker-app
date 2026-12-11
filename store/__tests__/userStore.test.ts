import * as authUtils from '../../lib/auth-utils';
import { getCurrentUser, supabase, type User } from '../../lib/supabase';
import { useUserStore } from '../userStore';

jest.mock('../../lib/auth-utils', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  signUp: jest.fn(),
}));

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
  getCurrentUser: jest.fn(),
}));

const profile: User = {
  id: '123',
  username: 'testuser',
  email: 'test@example.com',
  xp: 0,
  level: 1,
  current_streak: 0,
  longest_streak: 0,
  timezone: 'UTC',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const state = () => useUserStore.getState();

describe('userStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useUserStore.setState({ user: null, isLoading: false, error: null, isAuthenticated: false });
  });

  describe('initialize', () => {
    it('loads the profile when a session exists', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { user: { id: '123' } } },
        error: null,
      });
      (getCurrentUser as jest.Mock).mockResolvedValue(profile);

      await state().initialize();

      expect(state()).toMatchObject({
        user: profile,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    });

    it('stays signed out without a session', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: null,
      });

      await state().initialize();

      expect(state()).toMatchObject({ user: null, isAuthenticated: false, isLoading: false });
    });

    it('keeps the error when the session cannot be read', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: new Error('Initialization error'),
      });

      await state().initialize();

      expect(state()).toMatchObject({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: 'Initialization error',
      });
    });
  });

  describe('login', () => {
    it('signs in and clears the loading flag', async () => {
      (authUtils.signIn as jest.Mock).mockResolvedValue({ user: { id: '123' }, session: {} });

      await state().login('test@example.com', 'password123');

      expect(authUtils.signIn).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(state()).toMatchObject({ isLoading: false, error: null });
    });

    it('stores the error and rethrows', async () => {
      (authUtils.signIn as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      await expect(state().login('test@example.com', 'wrong')).rejects.toThrow(
        'Invalid credentials'
      );
      expect(state()).toMatchObject({ isLoading: false, error: 'Invalid credentials' });
    });
  });

  describe('register', () => {
    it('passes the name through to sign up', async () => {
      (authUtils.signUp as jest.Mock).mockResolvedValue({ user: { id: '123' }, session: null });

      await state().register('test@example.com', 'password123', 'John Doe');

      expect(authUtils.signUp).toHaveBeenCalledWith('test@example.com', 'password123', 'John Doe');
      expect(state()).toMatchObject({ isLoading: false, error: null, isAuthenticated: false });
    });

    it('stores the error and rethrows', async () => {
      (authUtils.signUp as jest.Mock).mockRejectedValue(new Error('Email already in use'));

      await expect(state().register('existing@example.com', 'password123')).rejects.toThrow(
        'Email already in use'
      );
      expect(state()).toMatchObject({ isLoading: false, error: 'Email already in use' });
    });
  });

  describe('logout', () => {
    it('signs out', async () => {
      (authUtils.signOut as jest.Mock).mockResolvedValue(undefined);

      await state().logout();

      expect(authUtils.signOut).toHaveBeenCalled();
      expect(state().isLoading).toBe(false);
    });

    it('stores the error and rethrows', async () => {
      (authUtils.signOut as jest.Mock).mockRejectedValue(new Error('Logout failed'));

      await expect(state().logout()).rejects.toThrow('Logout failed');
      expect(state()).toMatchObject({ isLoading: false, error: 'Logout failed' });
    });
  });

  it('clearError resets the error', () => {
    useUserStore.setState({ error: 'Some error' });
    state().clearError();
    expect(state().error).toBeNull();
  });
});
