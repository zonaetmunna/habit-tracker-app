# Architecture

An Expo app that talks straight to Supabase. There is no custom API server: Postgres with Row Level Security is the backend, and the one piece of server logic that can't live in the database (sending push notifications) is an Edge Function.

## Folder map

```
app/                          Expo Router screens (auth/, drawer + tabs)
components/habits/            today's habit list rows and progress
lib/supabase.ts               the only Supabase client, plus table types
lib/auth-utils.ts             sign in / up / out, profile updates
lib/date-utils.ts             local-day date helpers and the daily streak count
lib/push.ts                   Expo push token + time zone saved to profiles
lib/useSessionSync.ts         restores the session, starts push + realtime for a signed-in user
lib/useAuthGate.ts            redirects between the auth screens and the app
store/userStore.ts            auth state and profile
store/habitStore.ts           habits and check-ins (habit_logs)
store/streakStore.ts          streaks from the habit_streaks view, kept live with realtime
scripts/smoke.mjs             end-to-end check against a running stack (pnpm smoke)
supabase/config.toml          Supabase CLI settings for local dev (ports 15430-15439)
supabase/migrations/          schema, RLS, streak view, reminder cron
supabase/tests/               pgTAP tests: RLS, streaks and xp, due reminders
supabase/functions/send-reminders/   Edge Function that sends due reminders
supabase/functions/_shared/expo.ts   Expo push API client used by the function
```

## Data

| Table / view | What |
| --- | --- |
| `profiles` | one row per auth user: username, xp, level, streaks, `timezone`, `expo_push_token` |
| `habits` | title, icon, color, `frequency` (`{Mon,Wed,Fri}`), optional `reminder_time` |
| `habit_logs` | one check-in per habit per day, `completed` flag |
| `followers` | who follows whom |
| `habit_streaks` (view) | current and longest streak per habit |
| `leaderboard` (view) | public columns of every profile, ordered by xp |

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
- **Column grants on `profiles`.** Users can update only `username`, `avatar_url`, `timezone` and `expo_push_token`. `xp`, `level` and streaks are written by a `security definer` trigger, so nobody can give themselves xp from the client.
- **Leaderboard as an owner-rights view.** Profiles are private under RLS (they hold the push token), so the leaderboard view runs with the owner's rights and exposes only public columns.
- **Streaks in a view, counted in scheduled days.** `habit_slot()` numbers a habit's scheduled days, so a Mon/Wed/Fri habit isn't broken by an empty Tuesday. Consecutive slots then become a standard gaps-and-islands query. Check-ins on unscheduled days are ignored, so they can't stand in for a missed day. The view uses `security_invoker` so RLS still applies.
- **Log updates re-check habit ownership.** The insert and update policies on `habit_logs` both require the habit to belong to the user, so nobody can move a log onto someone else's habit and block that day's check-in.
- **One check-in row per habit and day.** The app upserts on `(habit_id, date)`, so toggling twice or from two devices updates the same row.
- **Local calendar days on the client.** Dates are built from local date parts, not `toISOString()`, so "today" in the app matches the day the user sees (and the profile time zone the view uses).
- **Realtime triggers a refetch, not a local recompute.** The streak rules live in one place (SQL). The client only listens for "something changed" and reads the view again, which also keeps two devices in sync.
- **Reminder times are local.** `profiles.timezone` is saved from the device. `due_habit_reminders()` converts `now()` to each user's zone and picks reminders that fell in the last 15 minutes, matching the cron interval, so each reminder is sent once.
