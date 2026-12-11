import * as authUtils from '../../lib/auth-utils';
import { getCurrentUser, supabase } from '../../lib/supabase';
import { useUserStore } from '../userStore';

// Mock the auth utility functions and supabase client
jest.mock('../../lib/auth-utils', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  signUp: jest.fn(),
  getSession: jest.fn(),
}));

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    from: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    single: jest.fn(),
  },
  getCurrentUser: jest.fn(),
  User: {},
}));

describe('userStore', () => {
  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Reset the store to initial state
    const store = useUserStore.getState();
    store.user = null;
    store.isLoading = false;
    store.error = null;
    store.isAuthenticated = false;
  });

  describe('initialize', () => {
    it('should initialize the user state from session when user is authenticated', async () => {
      // Mock session response
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: { user: { id: '123' } } },
        error: null,
      });

      // Mock getCurrentUser
      (getCurrentUser as jest.Mock).mockResolvedValue({
        id: '123',
        username: 'testuser',
        email: 'test@example.com',
        avatar_url: 'https://example.com/avatar.jpg',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        xp: 0,
        level: 1,
        current_streak: 0,
        longest_streak: 0,
      });

      const store = useUserStore.getState();
      await store.initialize();

      expect(store.isAuthenticated).toBe(true);
      expect(store.user).toEqual({
        id: '123',
        username: 'testuser',
        email: 'test@example.com',
        avatar_url: 'https://example.com/avatar.jpg',
        created_at: expect.any(String),
        updated_at: expect.any(String),
        xp: 0,
        level: 1,
        current_streak: 0,
        longest_streak: 0,
      });
      expect(store.isLoading).toBe(false);
      expect(store.error).toBeNull();
    });

    it('should set user as unauthenticated when no session exists', async () => {
      // Mock session response with no session
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const store = useUserStore.getState();
      await store.initialize();

      expect(store.isAuthenticated).toBe(false);
      expect(store.user).toBeNull();
      expect(store.isLoading).toBe(false);
      expect(store.error).toBeNull();
    });

    it('should handle errors during initialization', async () => {
      // Mock error response
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: new Error('Initialization error'),
      });

      const store = useUserStore.getState();
      await store.initialize();

      expect(store.isAuthenticated).toBe(false);
      expect(store.user).toBeNull();
      expect(store.isLoading).toBe(false);
      expect(store.error).toBe('Initialization error');
    });
  });

  describe('login', () => {
    it('should set loading state and call signIn', async () => {
      // Mock successful login
      (authUtils.signIn as jest.Mock).mockResolvedValue({
        user: { id: '123' },
        session: {},
      });

      const store = useUserStore.getState();

      // Start with no loading or error
      expect(store.isLoading).toBe(false);
      expect(store.error).toBeNull();

      // Call login
      await store.login('test@example.com', 'password123');

      // Check that signIn was called with the right parameters
      expect(authUtils.signIn).toHaveBeenCalledWith('test@example.com', 'password123');

      // The authentication state will be updated by the auth state listener,
      // but for now we're just testing that loading state is managed correctly
      expect(store.isLoading).toBe(false);
      expect(store.error).toBeNull();
    });

    it('should handle login errors', async () => {
      // Mock login error
      const loginError = new Error('Invalid credentials');
      (authUtils.signIn as jest.Mock).mockRejectedValue(loginError);

      const store = useUserStore.getState();

      // Try to login and expect it to throw
      await expect(store.login('test@example.com', 'wrong_password')).rejects.toThrow(
        'Invalid credentials'
      );

      // Check error state
      expect(store.isLoading).toBe(false);
      expect(store.error).toBe('Invalid credentials');
    });
  });

  describe('register', () => {
    it('should call signUp with email and password', async () => {
      // Mock successful registration
      (authUtils.signUp as jest.Mock).mockResolvedValue({
        user: { id: '123' },
        session: null, // No session returned for signup that requires email confirmation
      });

      const store = useUserStore.getState();

      await store.register('test@example.com', 'password123');

      expect(authUtils.signUp).toHaveBeenCalledWith('test@example.com', 'password123', undefined);
      expect(store.isLoading).toBe(false);
      expect(store.error).toBeNull();
      // User should still be null after registration as email confirmation is required
      expect(store.isAuthenticated).toBe(false);
    });

    it('should include name when provided', async () => {
      // Mock successful registration
      (authUtils.signUp as jest.Mock).mockResolvedValue({
        user: { id: '123' },
        session: null,
      });

      const store = useUserStore.getState();

      await store.register('test@example.com', 'password123', 'John Doe');

      expect(authUtils.signUp).toHaveBeenCalledWith('test@example.com', 'password123', 'John Doe');
    });

    it('should handle registration errors', async () => {
      // Mock registration error
      const registerError = new Error('Email already in use');
      (authUtils.signUp as jest.Mock).mockRejectedValue(registerError);

      const store = useUserStore.getState();

      await expect(store.register('existing@example.com', 'password123')).rejects.toThrow(
        'Email already in use'
      );

      expect(store.isLoading).toBe(false);
      expect(store.error).toBe('Email already in use');
    });
  });

  describe('logout', () => {
    it('should call signOut and update state', async () => {
      // Mock successful logout
      (authUtils.signOut as jest.Mock).mockResolvedValue(undefined);

      const store = useUserStore.getState();
      // Manually set authenticated state for testing
      store.isAuthenticated = true;
      store.user = {
        id: '123',
        username: 'testuser',
        email: 'test@example.com',
        avatar_url: 'https://example.com/avatar.jpg',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        xp: 0,
        level: 1,
        current_streak: 0,
        longest_streak: 0,
      };

      await store.logout();

      expect(authUtils.signOut).toHaveBeenCalled();
      expect(store.isLoading).toBe(false);
      // The actual user and isAuthenticated state will be updated by the auth state listener
    });

    it('should handle logout errors', async () => {
      // Mock logout error
      const logoutError = new Error('Logout failed');
      (authUtils.signOut as jest.Mock).mockRejectedValue(logoutError);

      const store = useUserStore.getState();

      await expect(store.logout()).rejects.toThrow('Logout failed');

      expect(store.isLoading).toBe(false);
      expect(store.error).toBe('Logout failed');
    });
  });

  describe('clearError', () => {
    it('should clear the error state', () => {
      const store = useUserStore.getState();
      // Set an error
      store.error = 'Some error';

      store.clearError();

      expect(store.error).toBeNull();
    });
  });

  // Add more tests for updateUser and other functions as needed
});
