import { create } from 'zustand';

import { signIn, signOut, signUp } from '~/lib/auth-utils';
import { User, getCurrentUser, supabase } from '~/lib/supabase';

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  error: null,
  isAuthenticated: false,

  // Initialize user state from session
  initialize: async () => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;

      if (data.session) {
        // User is authenticated, get profile data
        const user = await getCurrentUser();
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        // No session, user is not authenticated
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }

      // Supabase calls awaited inside this callback deadlock the auth client,
      // so the profile fetch runs after the callback returns.
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setTimeout(async () => {
            const user = await getCurrentUser();
            set({ user, isAuthenticated: true, isLoading: false });
          }, 0);
        } else if (event === 'SIGNED_OUT') {
          // User signed out
          set({ user: null, isAuthenticated: false });
        }
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
    }
  },

  // Login user
  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      await signIn(email, password);

      // The auth state listener fills in the user.
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Login failed',
        isLoading: false,
      });
      throw error;
    }
  },

  // Register new user
  register: async (email: string, password: string, name?: string) => {
    try {
      set({ isLoading: true, error: null });

      // Pass the name to the signUp function to store it in user metadata
      await signUp(email, password, name);

      // Set loading to false but keep user null as they need to confirm email
      set({
        isLoading: false,
        error: null,
        // Don't set isAuthenticated to true yet, as they need to confirm email
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Registration failed',
        isLoading: false,
      });
      throw error;
    }
  },

  // Logout user
  logout: async () => {
    try {
      set({ isLoading: true, error: null });

      await signOut();

      // Auth state change listener will update the user state
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Logout failed',
        isLoading: false,
      });
      throw error;
    }
  },

  // Clear error message
  clearError: () => {
    set({ error: null });
  },

  // Update user profile
  updateUser: async (updates: Partial<User>) => {
    try {
      set({ isLoading: true, error: null });

      const user = get().user;
      if (!user) {
        throw new Error('Not authenticated');
      }

      // Update user in the database
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select('*')
        .single();

      if (error) throw error;

      // Update local state
      set({
        user: data as User,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update profile',
        isLoading: false,
      });
      throw error;
    }
  },
}));
