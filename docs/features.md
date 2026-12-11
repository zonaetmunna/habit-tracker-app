# Features

| Feature | Status | Where |
| --- | --- | --- |
| Email sign up / sign in | done | `lib/auth-utils.ts`, `store/userStore.ts`, `app/auth/` |
| Sign out | partial (store action, no button yet) | `store/userStore.ts` `logout` |
| Redirect to login when signed out | done | `lib/useAuthGate.ts` |
| Password reset email | partial (email sent, no in-app screen for the reset link) | `app/auth/forgot-password.tsx` |
| Profile row created on sign up | done, tested | `handle_new_user` trigger in `supabase/migrations/*_init.sql` |
| Habits CRUD (soft delete) | done (store, no create/edit screen yet) | `store/habitStore.ts` |
| Today's habits with check-in toggle | done | `app/(drawer)/index.tsx`, `components/habits/` |
| Daily check-ins (one row per habit and day) | done, smoke tested | `store/habitStore.ts` `logHabitCompletion` |
| Row Level Security on all tables | done, tested | `supabase/migrations`, `supabase/tests/rls.test.sql` |
| Streaks per habit (scheduled-day aware) | done, tested | `habit_streaks` view, `supabase/tests/streaks.test.sql`, `store/streakStore.ts` |
| Daily streak helper on the client | done, tested (not used by a screen yet) | `lib/date-utils.ts` `getStreakCount` |
| Live streak updates across devices | done (not verified on two devices) | `store/streakStore.ts` `subscribe`, realtime publication on `habit_logs` |
| XP and level on check-in | done, tested | `apply_habit_log_change` trigger |
| Push token registration | done (needs a real device) | `lib/push.ts`, `lib/useSessionSync.ts` |
| Habit reminders at local time | done (due list tested; sending needs a device and a hosted project) | `due_habit_reminders()`, `supabase/functions/send-reminders`, pg_cron job |
| Leaderboard data | done (view, no screen) | `leaderboard` view |
| Follow other users | partial (table + RLS, no UI) | `followers` table |
| Habit, tracker and leaderboard screens | planned | `app/(drawer)/(tabs)` still has the starter tabs |
| Progress charts and calendar heatmap | planned | read from `habit_logs` / `habit_streaks` |
| Avatar upload | partial (code, no bucket) | `lib/auth-utils.ts` `uploadAvatar`; needs a `user-avatars` bucket migration |
| Reset all progress | planned | |
| Social login (Google, Apple) | planned | Supabase auth providers in `config.toml` |
