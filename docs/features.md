# Features

"Checked in browser" means the screen was clicked through in the web export against the local stack.
The release APK was then run on an Android emulator against the hosted project: demo sign-in,
Today check-ins, the habits list, habit detail with heatmap, leaderboard and profile all work
there, including the native tabs. The native time picker and avatar upload have not been run on a
device yet.

| Feature | Status | Where |
| --- | --- | --- |
| Email sign up / sign in / sign out | done, checked in browser | `app/auth/`, `store/userStore.ts`, `app/(tabs)/(profile)/profile.tsx` |
| Demo login card (`EXPO_PUBLIC_DEMO_LOGIN=true`) | done, checked in browser | `components/auth/demo-card.tsx`, `lib/demo.ts` |
| Signed-in / signed-out route guards | done | `Stack.Protected` in `app/_layout.tsx` |
| Password reset: email + in-app new password screen | done (reset link not tested on a phone) | `app/auth/forgot-password.tsx`, `app/reset-password.tsx`, `hooks/use-password-recovery.ts` |
| Change password while signed in | done | `components/profile/password-form.tsx` |
| Today: scheduled habits, check-in toggle, progress, xp | done, checked in browser | `app/(tabs)/(today)/index.tsx`, `hooks/use-today.ts` |
| Habits list, create, edit, archive | done; create and archive checked in browser, edit form opened but not saved | `app/(tabs)/(habits)/habits.tsx`, `app/habit-form.tsx`, `store/habitStore.ts` |
| Weekday chips + presets (Every day, Sun–Thu, Weekdays) | done, checked in browser | `components/habits/weekday-picker.tsx` |
| Reminder time per habit | done (native time picker not run on a device) | `components/habits/reminder-field.tsx`, `time-input*.tsx` |
| Colour and icon per habit | done, checked in browser | `components/habits/look-picker.tsx` |
| Habit detail: current + best streak, 12-week heatmap, completion rate | done, checked in browser, tested | `app/habit/[id].tsx`, `lib/heatmap.ts` |
| Leaderboard with "You" highlighted, follow / unfollow, Following filter | done, checked in browser, tested | `app/(tabs)/(leaderboard)/leaderboard.tsx`, `store/leaderboardStore.ts` |
| Profile: name, username, avatar upload, level + xp, time zone | done; screen checked in browser, avatar upload and saving not clicked (demo account is read-only) | `app/(tabs)/(profile)/profile.tsx`, `hooks/use-profile.ts` |
| Avatar storage: public `user-avatars` bucket, owner-folder RLS | done, tested | `supabase/migrations/20261230120100_avatar_storage.sql`, `supabase/tests/avatars.test.sql` |
| Profile row on sign up (full name, username and device time zone from the sign-up form) | done, tested | `handle_new_user` in `20261230120000_profile_names_and_descriptions.sql` |
| Row Level Security on all tables | done, tested | `supabase/migrations`, `supabase/tests/rls.test.sql` |
| Streaks per habit, counted on scheduled days | done, tested | `habit_streaks` view, `supabase/tests/streaks.test.sql` |
| Live current streak on the leaderboard | done, tested | `live_current_streak()`, `supabase/tests/profiles.test.sql` |
| XP and level on check-in | done, tested | `apply_habit_log_change` trigger |
| Live streak updates (realtime), cleaned up on sign out | done (not checked on two devices) | `store/streakStore.ts`, `lib/useSessionSync.ts` |
| Push token registration | off on Android until Firebase (FCM) is set up; iOS needs a real phone, not run | `lib/push.ts`, `lib/push-support.ts`; skipped on web by `lib/push.web.ts` |
| Reminders at local time | backend live (cron every 15 min, function deployed); delivery to Android waits on FCM | `due_habit_reminders()`, `supabase/functions/send-reminders` |
| Realistic demo data (8 users, ~75 days) | done, run against the local stack | `scripts/seed/`, `supabase/seed.sql`, `scripts/seed-remote.mjs` |
| Android release config (package, version, icon, splash) | done (APK not built here) | `app.json`, `eas.json`, `assets/` |
| Light and dark mode | done (dark mode not checked on screen) | `theme/colors.ts` |
| Reset all progress | planned | |
| Social login (Google, Apple) | planned | |
| Demo account read-only on the server | planned (today only the app blocks profile edits) | |
