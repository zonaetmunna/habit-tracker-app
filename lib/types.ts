// Row shapes of the tables and views in supabase/migrations.

export type Profile = {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  current_streak: number;
  longest_streak: number;
  timezone: string;
  expo_push_token: string | null;
  created_at: string;
  updated_at: string;
};

/** The columns a user may change on their own profile (column grants in the migrations). */
export type ProfileUpdate = Partial<
  Pick<Profile, 'username' | 'full_name' | 'timezone' | 'avatar_url'>
>;

export type Habit = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  frequency: string[];
  reminder_time: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

/** What the habit form writes; user_id defaults to auth.uid() in the database. */
export type HabitInput = Pick<
  Habit,
  'title' | 'description' | 'icon' | 'color' | 'frequency' | 'reminder_time'
>;

export type HabitLog = {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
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

export type LeaderboardEntry = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  current_streak: number;
  longest_streak: number;
};

export type Follower = {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
};
