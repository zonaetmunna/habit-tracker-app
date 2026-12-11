import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Initialize Supabase client
const supabaseUrl =
  Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey =
  Constants.expoConfig?.extra?.supabaseKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase URL or anon key. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env file.'
  );
}

// Web static rendering runs this module in Node, where there is no session to keep.
const isServer = typeof window === 'undefined';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: isServer ? undefined : AsyncStorage,
    autoRefreshToken: !isServer,
    persistSession: !isServer,
    detectSessionInUrl: false,
  },
});

// Types for database tables
export type User = {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  xp: number;
  current_streak: number;
  longest_streak: number;
  level: number;
  timezone: string;
  expo_push_token?: string | null;
  created_at: string;
  updated_at: string;
};

export type Habit = {
  id: string;
  user_id: string;
  title: string;
  icon?: string;
  color?: string;
  frequency: string[]; // ["Mon", "Wed", "Fri"]
  reminder_time?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type HabitLog = {
  id: string;
  habit_id: string;
  date: string; // "YYYY-MM-DD"
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export type HabitStreak = {
  habit_id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
};

export type Follower = {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
};

// Helper function to check if a user is authenticated
export const isUserAuthenticated = async (): Promise<boolean> => {
  const { data, error } = await supabase.auth.getSession();
  return !error && !!data.session;
};

// Helper function to get the current user
export const getCurrentUser = async (): Promise<User | null> => {
  // Get the current authenticated user
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) return null;

  // Get the user profile data
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  if (error || !data) return null;

  return data as User;
};
