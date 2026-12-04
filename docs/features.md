# Features

| Feature | Status | Where |
| --- | --- | --- |
| Email sign up / sign in / sign out | done | `lib/auth-utils.ts`, `store/userStore.ts`, `app/auth/` |
| Profile row created on sign up | done | `handle_new_user` trigger in `supabase/migrations/*_init.sql` |
| Habits CRUD (soft delete) | done (store) | `store/habitStore.ts` |
| Daily check-ins | done (store) | `store/habitStore.ts` `logHabitCompletion` |
| Row Level Security on all tables | done | `supabase/migrations/*_init.sql` |
| Streaks per habit (scheduled-day aware) | done | `habit_streaks` view in `*_streaks.sql`, `store/streakStore.ts` |
| Live streak updates across devices | done | `store/streakStore.ts` `subscribe`, realtime publication on `habit_logs` |
| XP and level on check-in | done | `apply_habit_log_change` trigger |
| Push token registration | done | `lib/push.ts`, `lib/useSessionSync.ts` |
| Habit reminders at local time | done | `due_habit_reminders()`, `supabase/functions/send-reminders`, pg_cron job |
| Leaderboard data | done (view) | `leaderboard` view |
| Follow other users | partial (table + RLS, no UI) | `followers` table |
| Habit, tracker and leaderboard screens | planned | `app/(drawer)` still has the starter tabs |
| Progress charts and calendar heatmap | planned | read from `habit_logs` / `habit_streaks` |
| Avatar upload | partial (code, no bucket) | `lib/auth-utils.ts` `uploadAvatar`; needs a `user-avatars` bucket migration |
| Reset all progress | planned | |
| Social login (Google, Apple) | planned | Supabase auth providers in `config.toml` |
