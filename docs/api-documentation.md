# API Documentation

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Overview

This document provides detailed information about the API endpoints used in the Habit Tracker app. The application primarily uses Supabase for backend services, with the Supabase JavaScript client for API interactions.

## Authentication API

### Sign Up

Create a new user account.

```typescript
const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
};
```

### Sign In

Authenticate a user and create a session.

```typescript
const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};
```

### Sign Out

End the current user session.

```typescript
const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
```

### Reset Password

Send a password reset email to the user.

```typescript
const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'habittracker://reset-password',
  });

  if (error) throw error;
};
```

### Update User

Update user profile information.

```typescript
const updateUser = async (updates: { username?: string; avatar_url?: string }) => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', supabase.auth.user()?.id)
    .single();

  if (error) throw error;
  return data;
};
```

## User API

### Get User Profile

Retrieve the current user's profile data.

```typescript
const getUserProfile = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', supabase.auth.user()?.id)
    .single();

  if (error) throw error;
  return data;
};
```

### Get User by Username

Find a user by their username.

```typescript
const getUserByUsername = async (username: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, username, avatar_url, xp, level, current_streak, longest_streak')
    .eq('username', username)
    .single();

  if (error) throw error;
  return data;
};
```

### Upload Avatar

Upload a user avatar image.

```typescript
const uploadAvatar = async (file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${supabase.auth.user()?.id}-${Math.random()}.${fileExt}`;
  const filePath = `avatars/${fileName}`;

  const { error } = await supabase.storage.from('user-avatars').upload(filePath, file);

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from('user-avatars').getPublicUrl(filePath);

  // Update user profile with avatar URL
  await updateUser({ avatar_url: publicUrl });

  return publicUrl;
};
```

## Habits API

### Create Habit

Create a new habit for the current user.

```typescript
interface HabitCreateData {
  title: string;
  icon?: string;
  color?: string;
  frequency: string[]; // Days of week: ["Mon", "Wed", "Fri"]
  reminder_time?: string; // Format: "HH:MM:SS"
}

const createHabit = async (habitData: HabitCreateData) => {
  const { data, error } = await supabase
    .from('habits')
    .insert([
      {
        user_id: supabase.auth.user()?.id,
        ...habitData,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};
```

### Get User Habits

Retrieve all habits for the current user.

```typescript
const getUserHabits = async (activeOnly: boolean = true) => {
  let query = supabase.from('habits').select('*').eq('user_id', supabase.auth.user()?.id);

  if (activeOnly) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query.order('created_at');

  if (error) throw error;
  return data;
};
```

### Get Habits for Date

Get habits scheduled for a specific date.

```typescript
const getHabitsForDate = async (date: string) => {
  // Format: "YYYY-MM-DD"
  const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
  const shortDay = dayOfWeek.substring(0, 3); // "Mon", "Tue", etc.

  const { data, error } = await supabase
    .from('habits')
    .select(
      `
      *,
      habit_logs!inner(date, completed)
    `
    )
    .eq('user_id', supabase.auth.user()?.id)
    .eq('is_active', true)
    .contains('frequency', [shortDay])
    .eq('habit_logs.date', date);

  if (error) throw error;

  // If habit doesn't have a log entry for today, we need to add it separately
  const habitsWithoutLogs = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', supabase.auth.user()?.id)
    .eq('is_active', true)
    .contains('frequency', [shortDay])
    .not('id', 'in', `(${data.map((h) => h.id).join(',')})`);

  return [
    ...data,
    ...(habitsWithoutLogs.data?.map((habit) => ({
      ...habit,
      habit_logs: [{ date, completed: false }],
    })) || []),
  ];
};
```

### Update Habit

Update an existing habit.

```typescript
interface HabitUpdateData {
  title?: string;
  icon?: string;
  color?: string;
  frequency?: string[];
  reminder_time?: string;
  is_active?: boolean;
}

const updateHabit = async (habitId: string, updates: HabitUpdateData) => {
  const { data, error } = await supabase
    .from('habits')
    .update(updates)
    .eq('id', habitId)
    .eq('user_id', supabase.auth.user()?.id)
    .select()
    .single();

  if (error) throw error;
  return data;
};
```

### Delete Habit

Delete a habit.

```typescript
const deleteHabit = async (habitId: string) => {
  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('id', habitId)
    .eq('user_id', supabase.auth.user()?.id);

  if (error) throw error;
};
```

## Habit Logs API

### Log Habit Completion

Mark a habit as completed or not completed for a specific date.

```typescript
const logHabitCompletion = async (
  habitId: string,
  date: string, // Format: "YYYY-MM-DD"
  completed: boolean
) => {
  // Check if a log already exists
  const { data: existingLog } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('habit_id', habitId)
    .eq('date', date)
    .maybeSingle();

  if (existingLog) {
    // Update existing log
    const { data, error } = await supabase
      .from('habit_logs')
      .update({ completed })
      .eq('id', existingLog.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    // Create new log
    const { data, error } = await supabase
      .from('habit_logs')
      .insert([
        {
          habit_id: habitId,
          date,
          completed,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
```

### Get Habit Logs

Get completion logs for a habit within a date range.

```typescript
const getHabitLogs = async (
  habitId: string,
  startDate: string, // Format: "YYYY-MM-DD"
  endDate: string // Format: "YYYY-MM-DD"
) => {
  const { data, error } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('habit_id', habitId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date');

  if (error) throw error;
  return data;
};
```

### Get Logs for Date Range

Get all habit logs for the current user within a date range.

```typescript
const getLogsForDateRange = async (
  startDate: string, // Format: "YYYY-MM-DD"
  endDate: string // Format: "YYYY-MM-DD"
) => {
  const { data, error } = await supabase
    .from('habits')
    .select(
      `
      id,
      title,
      color,
      icon,
      habit_logs!inner(date, completed)
    `
    )
    .eq('user_id', supabase.auth.user()?.id)
    .gte('habit_logs.date', startDate)
    .lte('habit_logs.date', endDate);

  if (error) throw error;
  return data;
};
```

## Leaderboard API

### Get Global Leaderboard

Get the global leaderboard sorted by XP.

```typescript
const getGlobalLeaderboard = async (limit: number = 100, offset: number = 0) => {
  const { data, error } = await supabase
    .from('leaderboard_view') // Using the view created in the database
    .select('*')
    .range(offset, offset + limit - 1)
    .order('xp', { ascending: false });

  if (error) throw error;
  return data;
};
```

### Get Friends Leaderboard

Get a leaderboard of users the current user is following.

```typescript
const getFriendsLeaderboard = async () => {
  const { data, error } = await supabase
    .from('users')
    .select(
      `
      id,
      username,
      avatar_url,
      xp,
      level,
      current_streak,
      longest_streak
    `
    )
    .in(
      'id',
      supabase.from('followers').select('following_id').eq('follower_id', supabase.auth.user()?.id)
    )
    .order('xp', { ascending: false });

  if (error) throw error;
  return data;
};
```

## Social API

### Follow User

Start following another user.

```typescript
const followUser = async (followingId: string) => {
  const { data, error } = await supabase
    .from('followers')
    .insert([
      {
        follower_id: supabase.auth.user()?.id,
        following_id: followingId,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};
```

### Unfollow User

Stop following a user.

```typescript
const unfollowUser = async (followingId: string) => {
  const { error } = await supabase
    .from('followers')
    .delete()
    .eq('follower_id', supabase.auth.user()?.id)
    .eq('following_id', followingId);

  if (error) throw error;
};
```

### Get Followers

Get users who are following the current user.

```typescript
const getFollowers = async () => {
  const { data, error } = await supabase
    .from('followers')
    .select(
      `
      follower_id,
      users:follower_id(
        id,
        username,
        avatar_url
      )
    `
    )
    .eq('following_id', supabase.auth.user()?.id);

  if (error) throw error;
  return data.map((item) => item.users);
};
```

### Get Following

Get users that the current user is following.

```typescript
const getFollowing = async () => {
  const { data, error } = await supabase
    .from('followers')
    .select(
      `
      following_id,
      users:following_id(
        id,
        username,
        avatar_url
      )
    `
    )
    .eq('follower_id', supabase.auth.user()?.id);

  if (error) throw error;
  return data.map((item) => item.users);
};
```

## Analytics API

### Get User Stats

Get detailed statistics for the current user.

```typescript
const getUserStats = async () => {
  const { data, error } = await supabase.rpc('get_user_stats', {
    user_id: supabase.auth.user()?.id,
  });

  if (error) throw error;
  return data;
};
```

### Get Habit Completion Rates

Get completion rates for all user habits.

```typescript
const getHabitCompletionRates = async () => {
  const { data, error } = await supabase
    .from('habit_completion_rate_view')
    .select('*')
    .eq('user_id', supabase.auth.user()?.id);

  if (error) throw error;
  return data;
};
```

### Get Weekly Summary

Get a summary of habit completion for the past week.

```typescript
const getWeeklySummary = async () => {
  // Calculate date range for past week
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 6); // 7 days including today

  const startDateStr = startDate.toISOString().split('T')[0];
  const endDateStr = today.toISOString().split('T')[0];

  const { data, error } = await supabase.rpc('get_weekly_summary', {
    user_id: supabase.auth.user()?.id,
    start_date: startDateStr,
    end_date: endDateStr,
  });

  if (error) throw error;
  return data;
};
```

## Error Handling

All API functions follow a consistent error handling pattern:

```typescript
try {
  const result = await apiFunction(params);
  // Process successful result
} catch (error) {
  if (error instanceof Error) {
    // Handle specific error cases
    if (error.message.includes('JWT expired')) {
      // Handle session expiration
    } else if (error.message.includes('not found')) {
      // Handle not found errors
    } else {
      // Handle other errors
    }
  }
  // Rethrow or handle error
}
```

## Realtime Subscriptions

### Subscribe to Habit Changes

Listen for changes to habits in real-time.

```typescript
const subscribeToHabits = (callback: (payload: any) => void) => {
  const subscription = supabase
    .channel('public:habits')
    .on(
      'postgres_changes',
      {
        event: '*', // Listen to all changes
        schema: 'public',
        table: 'habits',
        filter: `user_id=eq.${supabase.auth.user()?.id}`,
      },
      callback
    )
    .subscribe();

  return subscription;
};
```

### Subscribe to Habit Log Changes

Listen for changes to habit logs in real-time.

```typescript
const subscribeToHabitLogs = (habitId: string, callback: (payload: any) => void) => {
  const subscription = supabase
    .channel(`public:habit_logs:habit_id=eq.${habitId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'habit_logs',
        filter: `habit_id=eq.${habitId}`,
      },
      callback
    )
    .subscribe();

  return subscription;
};
```

## Data Models

### User

```typescript
interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  xp: number;
  current_streak: number;
  longest_streak: number;
  level: number;
  created_at: string;
  updated_at: string;
}
```

### Habit

```typescript
interface Habit {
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
}
```

### HabitLog

```typescript
interface HabitLog {
  id: string;
  habit_id: string;
  date: string; // "YYYY-MM-DD"
  completed: boolean;
  created_at: string;
  updated_at: string;
}
```

### Follower

```typescript
interface Follower {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}
```

## Rate Limiting and Quotas

The Supabase free tier has the following limitations:

- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 2 GB

There are no specific API rate limits in Supabase, but it's good practice to:

- Implement client-side caching
- Batch API calls where possible
- Limit realtime subscriptions to necessary tables
- Use proper indexing to optimize database queries
