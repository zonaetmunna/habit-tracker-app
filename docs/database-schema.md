# Database Schema and Supabase Configuration

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Overview

This document details the database schema for the Habit Tracker app, implemented using Supabase. It includes table definitions, relationships, indexes, and Row Level Security (RLS) policies.

## Schema Diagram

```
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│     users     │       │    habits     │       │  habit_logs   │
├───────────────┤       ├───────────────┤       ├───────────────┤
│ id            │       │ id            │       │ id            │
│ email         │       │ user_id       │─────┐ │ habit_id      │────┐
│ username      │       │ title         │     │ │ date          │    │
│ avatar_url    │       │ icon          │     │ │ completed     │    │
│ xp            │       │ color         │     │ │ created_at    │    │
│ current_streak│◄──────│ frequency     │     │ │ updated_at    │    │
│ longest_streak│       │ reminder_time │     │ └───────────────┘    │
│ level         │       │ is_active     │     │                      │
│ created_at    │       │ created_at    │     │                      │
│ updated_at    │       │ updated_at    │     │                      │
└───────────────┘       └───────────────┘     │                      │
        ▲                                      │                      │
        │                                      │                      │
        │                                      │                      │
        │        ┌───────────────┐            │                      │
        │        │   followers   │            │                      │
        │        ├───────────────┤            │                      │
        └────────│ follower_id   │            │                      │
                 │ following_id  │            │                      │
                 │ created_at    │            │                      │
                 └───────────────┘            │                      │
                                             │                      │
                                             │                      │
                                             │                      │
                                             │                      │
                                             └──────────────────────┘
```

## Table Definitions

### 1. users

Stores user account information and global statistics.

```sql
CREATE TABLE users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0 NOT NULL,
  current_streak INTEGER DEFAULT 0 NOT NULL,
  longest_streak INTEGER DEFAULT 0 NOT NULL,
  level INTEGER DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,

  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 25),
  CONSTRAINT username_format CHECK (username ~* '^[a-zA-Z0-9_]+$')
);

-- Function to create a new user record when a user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, username)
  VALUES (new.id, new.email, 'user_' || substr(new.id::text, 1, 8));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();
```

### 2. habits

Stores information about the habits users want to track.

```sql
CREATE TABLE habits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  frequency TEXT[] NOT NULL, -- Array of days: ["Mon", "Wed", "Fri"]
  reminder_time TIME,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,

  CONSTRAINT title_length CHECK (char_length(title) >= 1 AND char_length(title) <= 100)
);

-- Index for faster querying by user
CREATE INDEX habits_user_id_idx ON habits(user_id);
```

### 3. habit_logs

Records each daily log of habit completion.

```sql
CREATE TABLE habit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,

  -- Each habit can only have one log entry per day
  CONSTRAINT unique_habit_date UNIQUE(habit_id, date)
);

-- Index for faster querying by habit and date
CREATE INDEX habit_logs_habit_id_idx ON habit_logs(habit_id);
CREATE INDEX habit_logs_date_idx ON habit_logs(date);
```

### 4. followers

Manages the follower relationships between users.

```sql
CREATE TABLE followers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,

  -- Prevent duplicate follows
  CONSTRAINT unique_follow UNIQUE(follower_id, following_id),
  -- Prevent self-follows
  CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

-- Indexes for faster querying
CREATE INDEX followers_follower_id_idx ON followers(follower_id);
CREATE INDEX followers_following_id_idx ON followers(following_id);
```

## Row Level Security (RLS) Policies

### users Table

```sql
-- Enable RLS on the users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read all profiles
CREATE POLICY "Users can view all profiles"
ON users FOR SELECT
USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);

-- No one can delete user profiles directly
CREATE POLICY "No one can delete profiles"
ON users FOR DELETE
USING (false);
```

### habits Table

```sql
-- Enable RLS on the habits table
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;

-- Users can view their own habits
CREATE POLICY "Users can view own habits"
ON habits FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own habits
CREATE POLICY "Users can create own habits"
ON habits FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own habits
CREATE POLICY "Users can update own habits"
ON habits FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own habits
CREATE POLICY "Users can delete own habits"
ON habits FOR DELETE
USING (auth.uid() = user_id);
```

### habit_logs Table

```sql
-- Enable RLS on the habit_logs table
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;

-- Users can view logs for their own habits
CREATE POLICY "Users can view own habit logs"
ON habit_logs FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM habits
    WHERE habits.id = habit_logs.habit_id
    AND habits.user_id = auth.uid()
  )
);

-- Users can create logs for their own habits
CREATE POLICY "Users can create logs for own habits"
ON habit_logs FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM habits
    WHERE habits.id = habit_logs.habit_id
    AND habits.user_id = auth.uid()
  )
);

-- Users can update logs for their own habits
CREATE POLICY "Users can update own habit logs"
ON habit_logs FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM habits
    WHERE habits.id = habit_logs.habit_id
    AND habits.user_id = auth.uid()
  )
);

-- Users can delete logs for their own habits
CREATE POLICY "Users can delete own habit logs"
ON habit_logs FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM habits
    WHERE habits.id = habit_logs.habit_id
    AND habits.user_id = auth.uid()
  )
);
```

### followers Table

```sql
-- Enable RLS on the followers table
ALTER TABLE followers ENABLE ROW LEVEL SECURITY;

-- Anyone can view follower relationships
CREATE POLICY "Anyone can view follower relationships"
ON followers FOR SELECT
USING (true);

-- Users can create their own follower relationships
CREATE POLICY "Users can follow others"
ON followers FOR INSERT
WITH CHECK (auth.uid() = follower_id);

-- Users can remove their own follower relationships
CREATE POLICY "Users can unfollow others"
ON followers FOR DELETE
USING (auth.uid() = follower_id);

-- No one can update follower relationships
CREATE POLICY "No updates to follower relationships"
ON followers FOR UPDATE
USING (false);
```

## Stored Procedures

### Calculate Streak

```sql
CREATE OR REPLACE FUNCTION calculate_user_streak(user_uuid UUID)
RETURNS void AS $$
DECLARE
  streak_count INTEGER := 0;
  max_streak INTEGER := 0;
  habits_completed BOOLEAN;
  current_date DATE := CURRENT_DATE;
  check_date DATE := current_date - INTERVAL '1 day';
BEGIN
  -- Loop backwards through days until we find a day without completion
  LOOP
    -- Check if all habits scheduled for this day were completed
    SELECT
      CASE
        WHEN COUNT(*) = 0 THEN FALSE
        WHEN COUNT(*) = SUM(CASE WHEN completed THEN 1 ELSE 0 END) THEN TRUE
        ELSE FALSE
      END INTO habits_completed
    FROM habits h
    LEFT JOIN habit_logs hl ON h.id = hl.habit_id AND hl.date = check_date
    WHERE h.user_id = user_uuid
    AND h.is_active = TRUE
    AND array_position(h.frequency, to_char(check_date, 'Dy')) IS NOT NULL;

    -- If no habits scheduled or not all completed, break
    IF NOT habits_completed THEN
      EXIT;
    END IF;

    -- Increment streak and move to previous day
    streak_count := streak_count + 1;
    check_date := check_date - INTERVAL '1 day';
  END LOOP;

  -- Update user's current streak
  UPDATE users
  SET
    current_streak = streak_count,
    longest_streak = GREATEST(longest_streak, streak_count),
    updated_at = NOW()
  WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql;
```

### Update XP on Habit Completion

```sql
CREATE OR REPLACE FUNCTION update_xp_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  -- If habit is being marked as completed
  IF NEW.completed = TRUE AND (OLD IS NULL OR OLD.completed = FALSE) THEN
    -- Get the user_id from the habit
    WITH habit_user AS (
      SELECT user_id FROM habits WHERE id = NEW.habit_id
    )
    -- Update the user's XP
    UPDATE users
    SET
      xp = xp + 10, -- Base XP for completing a habit
      level = 1 + FLOOR(SQRT(xp + 10) / 10)::INTEGER, -- Simple level formula
      updated_at = NOW()
    FROM habit_user
    WHERE users.id = habit_user.user_id;

    -- Calculate streak after updating completion
    PERFORM calculate_user_streak(
      (SELECT user_id FROM habits WHERE id = NEW.habit_id)
    );

  -- If habit is being marked as not completed
  ELSIF NEW.completed = FALSE AND OLD.completed = TRUE THEN
    -- Get the user_id from the habit
    WITH habit_user AS (
      SELECT user_id FROM habits WHERE id = NEW.habit_id
    )
    -- Update the user's XP (deduct points)
    UPDATE users
    SET
      xp = GREATEST(0, xp - 10), -- Don't go below 0
      level = 1 + FLOOR(SQRT(GREATEST(0, xp - 10)) / 10)::INTEGER,
      updated_at = NOW()
    FROM habit_user
    WHERE users.id = habit_user.user_id;

    -- Recalculate streak after updating completion
    PERFORM calculate_user_streak(
      (SELECT user_id FROM habits WHERE id = NEW.habit_id)
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for the function
CREATE TRIGGER on_habit_log_change
  AFTER INSERT OR UPDATE ON habit_logs
  FOR EACH ROW EXECUTE PROCEDURE update_xp_on_completion();
```

## Indexes

Besides the indexes already defined, these additional indexes improve performance:

```sql
-- For user profile lookups
CREATE INDEX users_username_idx ON users(username);

-- For finding active habits
CREATE INDEX habits_active_idx ON habits(is_active);

-- For date range queries on logs
CREATE INDEX habit_logs_date_range_idx ON habit_logs USING btree (date);

-- For finding active habits for a given day
CREATE INDEX habits_frequency_idx ON habits USING GIN (frequency);
```

## Data Types

### Custom Types

```sql
-- Habit frequency type (days of the week)
CREATE TYPE day_of_week AS ENUM ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun');

-- Habit types/categories
CREATE TYPE habit_category AS ENUM (
  'Health',
  'Fitness',
  'Productivity',
  'Learning',
  'Mindfulness',
  'Social',
  'Finance',
  'Other'
);

-- In the future, add this column to the habits table:
-- ALTER TABLE habits ADD COLUMN category habit_category DEFAULT 'Other' NOT NULL;
```

## Views

### User Leaderboard View

```sql
CREATE VIEW leaderboard_view AS
SELECT
  u.id,
  u.username,
  u.avatar_url,
  u.xp,
  u.level,
  u.current_streak,
  u.longest_streak,
  COUNT(DISTINCT f.follower_id) AS follower_count
FROM users u
LEFT JOIN followers f ON u.id = f.following_id
GROUP BY
  u.id,
  u.username,
  u.avatar_url,
  u.xp,
  u.level,
  u.current_streak,
  u.longest_streak
ORDER BY u.xp DESC, u.longest_streak DESC;
```

### User Habits Completion Rate View

```sql
CREATE VIEW habit_completion_rate_view AS
SELECT
  h.user_id,
  h.id AS habit_id,
  h.title,
  COUNT(hl.id) AS total_logs,
  SUM(CASE WHEN hl.completed THEN 1 ELSE 0 END) AS completed_count,
  CASE
    WHEN COUNT(hl.id) = 0 THEN 0
    ELSE ROUND((SUM(CASE WHEN hl.completed THEN 1 ELSE 0 END)::NUMERIC / COUNT(hl.id)) * 100, 2)
  END AS completion_rate_percent
FROM habits h
LEFT JOIN habit_logs hl ON h.id = hl.habit_id
WHERE h.is_active = TRUE
GROUP BY h.user_id, h.id, h.title;
```

## Supabase Setup Instructions

1. Create a new Supabase project
2. Set up authentication providers (email, social login)
3. Run the SQL commands to create tables, functions, and policies
4. Set up storage buckets for user avatars and other media
5. Configure Supabase Edge Functions for any complex backend logic
6. Set up scheduled functions to:
   - Clean up old records
   - Calculate streaks daily
   - Send reminder notifications
