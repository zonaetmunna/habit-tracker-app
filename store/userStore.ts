import { create } from 'zustand';

import {
  signIn,
  signOut,
  signUp,
  updatePassword,
  uploadAvatar,
  type AvatarFile,
} from '~/lib/auth-utils';
import { getCurrentUser, supabase } from '~/lib/supabase';
import { deviceTimeZone } from '~/lib/timezones';
import type { Profile, ProfileUpdate } from '~/lib/types';

const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

interface UserState {
  user: Profile | null;
  /** True until the saved session has been checked on launch. */
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Set while the user is following a password-reset link. */
  isRecovering: boolean;
  error: string | null;

  /** Restores the session and listens for auth changes. Returns the unsubscribe. */
  initialize: () => Promise<() => void>;
  login: (email: string, password: string) => Promise<void>;
  /** Resolves true when the project wants the email confirmed before the first sign in. */
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: ProfileUpdate) => Promise<void>;
  changeAvatar: (file: AvatarFile) => Promise<void>;
  changePassword: (password: string) => Promise<void>;
  finishRecovery: () => void;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isRecovering: false,
  error: null,

  initialize: async () => {
    // Supabase calls awaited inside this callback deadlock the auth client,
    // so the profile fetch runs after the callback returns.
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') set({ isRecovering: true });
      if ((event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') && session) {
        setTimeout(async () => {
          const user = await getCurrentUser();
          set({ user, isAuthenticated: !!user, isLoading: false });
        }, 0);
      } else if (event === 'SIGNED_OUT') {
        set({ user: null, isAuthenticated: false, isRecovering: false });
      }
    });
    const unsubscribe = () => listener?.subscription.unsubscribe();

    try {
      set({ isLoading: true, error: null });
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;

      const user = data.session ? await getCurrentUser() : null;
      set({ user, isAuthenticated: !!user, isLoading: false });
    } catch (error) {
      set({
        error: message(error, 'Could not restore your session'),
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
    }
    return unsubscribe;
  },

  // The auth listener fills in the user; screens keep their own pending state.
  login: async (email, password) => {
    set({ error: null });
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      set({ error: message(error, 'Sign in failed') });
      throw error;
    }
  },

  register: async (email, password, name) => {
    set({ error: null });
    try {
      const data = await signUp(email.trim(), password, {
        name: name?.trim(),
        timezone: deviceTimeZone(),
      });
      return !data.session;
    } catch (error) {
      set({ error: message(error, 'Sign up failed') });
      throw error;
    }
  },

  logout: async () => {
    set({ error: null });
    try {
      await signOut();
    } catch (error) {
      set({ error: message(error, 'Sign out failed') });
      throw error;
    }
  },

  // xp, level and streaks change in a trigger after each check-in.
  refreshProfile: async () => {
    if (!get().user) return;
    const user = await getCurrentUser();
    if (user) set({ user });
  },

  updateProfile: async (updates) => {
    const user = get().user;
    if (!user) throw new Error('Not signed in');
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select('*')
      .single();
    if (error) {
      throw new Error(
        error.code === '23505' ? 'That username is taken. Try another one.' : error.message
      );
    }
    set({ user: data as Profile });
  },

  changeAvatar: async (file) => {
    const user = get().user;
    if (!user) throw new Error('Not signed in');
    const avatarUrl = await uploadAvatar(user.id, file);
    await get().updateProfile({ avatar_url: avatarUrl });
  },

  changePassword: async (password) => {
    await updatePassword(password);
  },

  finishRecovery: () => set({ isRecovering: false }),

  clearError: () => set({ error: null }),
}));
