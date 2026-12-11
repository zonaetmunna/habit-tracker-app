import {
    resetPassword,
    signIn,
    signOut,
    signUp
} from '../auth-utils';
import { supabase } from '../supabase';

// Mock the supabase client
jest.mock('../supabase', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
      getUser: jest.fn(),
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    from: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    single: jest.fn(),
    storage: {
      from: jest.fn().mockReturnThis(),
      upload: jest.fn(),
      getPublicUrl: jest.fn(),
    },
  },
}));

describe('auth-utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('signUp', () => {
    it('should sign up a user with email and password', async () => {
      const mockResponse = { data: { user: { id: '123' } }, error: null };
      (supabase.auth.signUp as jest.Mock).mockResolvedValue(mockResponse);

      const result = await signUp('test@example.com', 'password123');

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: undefined,
        },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should include the name in metadata when provided', async () => {
      const mockResponse = { data: { user: { id: '123' } }, error: null };
      (supabase.auth.signUp as jest.Mock).mockResolvedValue(mockResponse);

      const result = await signUp('test@example.com', 'password123', 'John Doe');

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: { full_name: 'John Doe' },
        },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should throw an error if signup fails', async () => {
      const mockError = { error: new Error('Signup failed'), data: null };
      (supabase.auth.signUp as jest.Mock).mockResolvedValue(mockError);

      await expect(signUp('test@example.com', 'password123')).rejects.toThrow('Signup failed');
    });
  });

  describe('signIn', () => {
    it('should sign in a user with email and password', async () => {
      const mockResponse = { data: { user: { id: '123' }, session: {} }, error: null };
      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue(mockResponse);

      const result = await signIn('test@example.com', 'password123');

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should throw an error if signin fails', async () => {
      const mockError = { error: new Error('Invalid credentials'), data: null };
      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue(mockError);

      await expect(signIn('test@example.com', 'wrong_password')).rejects.toThrow(
        'Invalid credentials'
      );
    });
  });

  describe('signOut', () => {
    it('should sign out the current user', async () => {
      const mockResponse = { error: null };
      (supabase.auth.signOut as jest.Mock).mockResolvedValue(mockResponse);

      await signOut();

      expect(supabase.auth.signOut).toHaveBeenCalled();
    });

    it('should throw an error if signout fails', async () => {
      const mockError = { error: new Error('Signout failed') };
      (supabase.auth.signOut as jest.Mock).mockResolvedValue(mockError);

      await expect(signOut()).rejects.toThrow('Signout failed');
    });
  });

  describe('resetPassword', () => {
    it('should send a password reset email', async () => {
      const mockResponse = { error: null };
      (supabase.auth.resetPasswordForEmail as jest.Mock).mockResolvedValue(mockResponse);

      await resetPassword('test@example.com');

      expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('test@example.com', {
        redirectTo: 'habittracker://reset-password',
      });
    });

    it('should throw an error if reset fails', async () => {
      const mockError = { error: new Error('Reset failed') };
      (supabase.auth.resetPasswordForEmail as jest.Mock).mockResolvedValue(mockError);

      await expect(resetPassword('invalid@email')).rejects.toThrow('Reset failed');
    });
  });

  // Add more tests for other functions as needed
});
