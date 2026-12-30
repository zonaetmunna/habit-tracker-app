# Architecture

An Expo app that talks straight to Supabase. There is no custom API server: Postgres with Row Level Security is the backend, and the one piece of server logic that can't live in the database (sending push notifications) is an Edge Function.

## Folder map

```text
app/                          routes only: (tabs)/ with one stack per tab, habit/[id], habit-form,
                              auth/, reset-password; guards are Stack.Protected in app/_layout.tsx
components/ui/                design-system primitives (text, button, field, chip, avatar, states)
components/habits/            check-in rows, heatmap, weekday picker, reminder field, look picker
components/navigation/        native tabs (app-tabs.tsx), JS tabs on web (app-tabs.web.tsx)
hooks/                        one hook per screen; screens stay presentational
theme/                        colours (light/dark), spacing, type, radius, shadows, icon map
lib/supabase.ts               the only Supabase client
lib/types.ts                  table and view types
lib/auth-utils.ts             sign in / up / out, password reset, avatar upload
lib/date-utils.ts             local-day helpers, schedules, time formatting
lib/heatmap.ts                12-week grid and completion rate from logs + schedule
lib/levels.ts, leaderboard.ts xp maths, ranking with shared places, display names
lib/push.ts (+ push.web.ts)   Expo push token + time zone saved to profiles; no-op on web
lib/useSessionSync.ts         restores the session, starts push + realtime, cleans up on sign out
store/userStore.ts            auth state, profile, avatar, password
store/habitStore.ts           habits and check-ins (optimistic toggle with rollback)
store/streakStore.ts          streaks from habit_streaks, kept live with realtime
store/leaderboardStore.ts     leaderboard rows, follows (optimistic follow / unfollow)
scripts/seed/                 demo users and the deterministic check-in pattern
scripts/seed-remote.mjs       seeds any project through the admin API (pnpm seed:remote)
scripts/smoke.mjs             end-to-end check against a running stack (pnpm smoke)
supabase/migrations/          schema, RLS, streak view, reminder cron, names, avatar bucket
supabase/tests/               pgTAP: RLS, streaks and xp, reminders, avatars, profiles
supabase/functions/send-reminders/   Edge Function that sends due reminders
```

## Data

| Table / view | What |
| --- | --- |
| `profiles` | one row per auth user: username, `full_name`, `avatar_url`, xp, level, streaks, `timezone`, `expo_push_token` |
| `habits` | title, `description`, icon, color, `frequency` (`{Mon,Wed,Fri}`), optional `reminder_time`, `is_active` (archive) |
| `habit_logs` | one check-in per habit per day, `completed` flag |
| `followers` | who follows whom |
| `habit_streaks` (view) | current and longest streak per habit |
| `leaderboard` (view) | public columns of every profile plus the live current streak, ordered by xp |
| `storage.objects` in `user-avatars` | public bucket; users write only under `<their uid>/` |

## Check-in flow

```mermaid
sequenceDiagram
  participant App as Expo app
  participant DB as Postgres (RLS)
  participant RT as Supabase Realtime
  App->>DB: upsert habit_logs (completed = true)
  DB->>DB: trigger apply_habit_log_change: xp, level, profile streak
  DB-->>RT: change on habit_logs (publication)
  RT-->>App: postgres_changes for user_id = me
  App->>DB: select * from habit_streaks
  DB-->>App: fresh streaks
```

## Reminder flow

```mermaid
flowchart LR
  Cron[pg_cron every 15 min] -->|pg_net POST + service key| Fn[send-reminders]
  Fn -->|rpc due_habit_reminders| DB[(Postgres)]
  Fn -->|batches of 100| Expo[Expo push API]
  Expo -->|DeviceNotRegistered| Fn
  Fn -->|clear expo_push_token| DB
```

## Design decisions

- **RLS instead of an API layer.** Every table has RLS on and policies keyed on `auth.uid()`, so the anon key in the app can only ever touch the signed-in user's rows. Policies use `(select auth.uid())` so Postgres evaluates it once per query, not per row.
- **`user_id` on `habit_logs`, defaulting to `auth.uid()`.** It duplicates `habits.user_id`, but it lets RLS and the realtime filter (`user_id=eq.<id>`) work without a join, and the app doesn't have to send it. The insert policy still checks that the habit belongs to the user.
- **Column grants on `profiles`.** Users can update only `username`, `full_name`, `avatar_url`, `timezone` and `expo_push_token`. `xp`, `level` and streaks are written by a `security definer` trigger, so nobody can give themselves xp from the client.
- **Leaderboard as an owner-rights view.** Profiles are private under RLS (they hold the push token), so the leaderboard view runs with the owner's rights and exposes only public columns.
- **Streaks in a view, counted in scheduled days.** `habit_slot()` numbers a habit's scheduled days, so a Mon/Wed/Fri habit isn't broken by an empty Tuesday. Consecutive slots then become a standard gaps-and-islands query. Check-ins on unscheduled days are ignored, so they can't stand in for a missed day. The view uses `security_invoker` so RLS still applies.
- **Log updates re-check habit ownership.** The insert and update policies on `habit_logs` both require the habit to belong to the user, so nobody can move a log onto someone else's habit and block that day's check-in.
- **One check-in row per habit and day.** The app upserts on `(habit_id, date)`, so toggling twice or from two devices updates the same row.
- **Local calendar days on the client.** Dates are built from local date parts, not `toISOString()`, so "today" in the app matches the day the user sees (and the profile time zone the view uses).
- **Realtime triggers a refetch, not a local recompute.** The streak rules live in one place (SQL). The client only listens for "something changed" and reads the view again, which also keeps two devices in sync.
- **Reminder times are local.** `profiles.timezone` is saved from the device. `due_habit_reminders()` converts `now()` to each user's zone and picks reminders that fell in the last 15 minutes, matching the cron interval, so each reminder is sent once.
- **Live streaks on the leaderboard.** `profiles.current_streak` only changes on a check-in, so it goes stale when someone stops. The leaderboard calls `live_current_streak(id)`, a `security definer` function that reads that user's best streak from `habit_streaks` (which is otherwise limited to your own rows by RLS). It runs once per row, which is fine for a leaderboard capped at 100 rows; a larger app would cache it.
- **Avatars in a public bucket, folder per user.** Reads are public so `expo-image` can cache plain URLs. Insert, update and delete policies require the first path segment to be `auth.uid()`. Each upload gets a new file name, so caches never show an old photo.
- **Sign-up metadata fills the profile.** `handle_new_user` takes the full name, a wanted username and the device time zone from the sign-up call. Bad or taken values fall back (to `user_<id>` and `UTC`) instead of failing the sign-up.
- **Screens are thin.** Each route renders components and gets data and actions from one hook in `hooks/`. Stores hold server state; pure logic (heatmap, levels, ranking, validation) lives in `lib/` with Jest tests.
