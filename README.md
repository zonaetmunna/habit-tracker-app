# Habit Tracker

An Android app for building small daily habits. You plan habits by weekday, check in each day, and
watch streaks, XP and a friendly leaderboard grow. Supabase is the whole backend.

## Purpose

Most people drop a new habit within a few weeks. Streaks, XP and a leaderboard of friends give a
small daily reason to check in. Habits run on a weekly schedule, streaks only count scheduled days
(a Sun–Thu habit is not broken by Friday), and each habit can have a reminder time in your own
time zone.

As a portfolio piece it shows "backend in the database" with Supabase:

- Row Level Security on every table and on avatar storage
- streaks and the leaderboard as SQL views
- XP from a trigger
- realtime updates
- an Edge Function that sends push reminders
- pgTAP tests for all of these rules

## Live

- **Download page:** <https://habit-tracker-app-zonaetmunna.vercel.app> (Android APK, QR code,
  install steps)
- **Demo account:** `demo@habits.test` / `habitdemo123` (also a one-tap button on the login
  screen), with about 75 days of realistic history
- **Backend:** Supabase project in Singapore (`azxltepamzorujgeqooq`)

## Status

v2, live. Android release `2.0.0` (versionCode 1), signed APK built by GitHub Actions and hosted on
Vercel Blob. Not in the Play Store.

- Backend: deployed (6 migrations, `send-reminders` Edge Function, reminder cron job) and tested
  (53 pgTAP tests). See [docs/deployment.md](./docs/deployment.md).
- App: tested on an Android emulator against the hosted project with the release APK: demo
  sign-in, today's check-ins (streak and XP update live), habits, habit detail with heatmap,
  leaderboard and profile.
- **Known limit:** push reminders don't arrive on Android yet. Expo delivers Android push through
  Firebase Cloud Messaging, which isn't set up, so the app keeps push off and says so in the
  reminder field. The steps to turn it on are in
  [docs/deployment.md](./docs/deployment.md#push-reminders-on-android).
- Full list with honest statuses: [docs/features.md](./docs/features.md).

## Features

- **Today**: the habits scheduled for today, a one-tap check-in, progress, level and XP.
- **Habits**: create, edit and archive. Each habit gets weekday chips (with Every day / Sun–Thu /
  Weekdays presets), a reminder time, a colour and an icon.
- **Habit detail**: current and best streak, a 12-week heatmap and the completion rate.
- **Leaderboard**: everyone ranked by XP with live streaks. Your row is highlighted. Follow people
  and filter to the ones you follow.
- **Profile**: name, username, avatar upload, level progress, time zone, password change, sign out.
- **Auth**: email sign up / sign in, forgot password with an in-app reset screen, and an optional
  "Use demo account" card.
- **Demo data**: 8 realistic users (mostly in Dhaka, plus one each in Toronto and London) with about
  75 days of check-ins.

## Stack

Expo SDK 58 (React Native 0.88, React 19.3, React Compiler), Expo Router with native tabs, @expo/ui,
expo-symbols, expo-image, Zustand, TypeScript 6. Styling is a small token theme with inline styles
(no NativeWind).

Supabase: Postgres 17, Auth, Storage, Realtime and Edge Functions (Deno). Tests use Jest and pgTAP.

## Folder structure

```text
app/                 Expo Router routes only
  (tabs)/            (today) (habits) (leaderboard) (profile), one stack per tab
  habit/[id].tsx     habit detail
  habit-form.tsx     create / edit (modal)
  auth/              login, register, forgot password
  reset-password.tsx new password after the email link
components/
  ui/                buttons, text, fields, chips, avatar, states (the design system)
  habits/            check-in rows, heatmap, weekday picker, reminder field, look picker
  leaderboard/ profile/ auth/ navigation/
hooks/               one hook per screen (use-today, use-habit-detail, ...)
lib/                 Supabase client, auth, dates, heatmap, levels, validation, push
store/               Zustand stores: user, habits, streaks (realtime), leaderboard
theme/               colours (light/dark), spacing, type, radius, icons, habit colours
supabase/
  migrations/        schema, RLS, views, triggers, avatar bucket
  tests/             pgTAP tests
  functions/         send-reminders Edge Function
  seed.sql           generated demo data (pnpm seed:sql)
scripts/             seed builders, remote seeder, smoke test, icon generator
assets/              app icon, adaptive icon, splash marks
docs/                how to run, deployment, features, architecture (+ v1 planning docs)
```

## Prerequisites

- Node.js 22+
- pnpm 12 (`packageManager` is `pnpm@12.26.0`; run `corepack enable`)
- Docker (local Supabase stack; the Supabase CLI is a dev dependency)
- An Android phone or emulator with a development build. Push notifications need a real phone.

## Quick start

```bash
git clone https://github.com/zonaetmunna/habit-tracker-app.git
cd habit-tracker-app
pnpm install
pnpm exec supabase start        # Postgres 17 + Auth + Storage in Docker, API on http://127.0.0.1:15431
pnpm exec supabase status       # copy the API URL and anon key into .env (see .env.example)
pnpm dev                        # sign in as demo@habits.test / habitdemo123
```

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm smoke`, `pnpm build`.
Details and troubleshooting: [docs/how-to-run.md](./docs/how-to-run.md).

## Production

| Part | Where |
| --- | --- |
| Backend | Supabase project `habit-tracker-app` (ref `azxltepamzorujgeqooq`, Singapore), `https://azxltepamzorujgeqooq.supabase.co` |
| Android app | release APK built by GitHub Actions, hosted on Vercel Blob |
| Landing page | <https://habit-tracker-app-zonaetmunna.vercel.app> |

Deploy steps, seeding, rollback, logs and free-plan limits: [docs/deployment.md](./docs/deployment.md).

## Environment variables

| File | Name | Required | What it is | Where to get it | Example |
| --- | --- | --- | --- | --- | --- |
| `.env` | `EXPO_PUBLIC_SUPABASE_URL` | yes | Supabase API URL (on a phone use your LAN IP, not 127.0.0.1) | `pnpm exec supabase status`, or Project Settings > API | `http://127.0.0.1:15431` |
| `.env` | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon (public) key | same | `your-anon-key` |
| `.env` | `EXPO_PUBLIC_DEMO_LOGIN` | no | `true` shows the "Use demo account" card on the login screen | set it yourself | `false` |
| shell only | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | for `pnpm seed:remote` | target project and its service role key. Never put the service key in `.env` or the app | `pnpm exec supabase status`, or Project Settings > API | - |
| `supabase/functions/.env` | `EXPO_ACCESS_TOKEN` | no | Expo token, only if push security is on for the Expo project | expo.dev > Access tokens | empty |
| (set by Supabase) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | automatic | read by the Edge Function; Supabase injects them | - | - |

`EXPO_PUBLIC_*` values are built into the app bundle. For the release APK they are set in the build
job (see [docs/deployment.md](./docs/deployment.md)).

## Documentation

- [How to run](./docs/how-to-run.md)
- [Deployment](./docs/deployment.md)
- [Features](./docs/features.md)
- [Architecture](./docs/architecture.md)

The other pages in `docs/` are the original v1 plan, kept for history; [docs/index.md](./docs/index.md)
says which ones still match the code.

## License

MIT

## Versions

| Version | Stack | Where |
| --- | --- | --- |
| v1 | Expo + Supabase client only | tag `v1.0.0` |
| v2 | Expo SDK 58 + Supabase schema: RLS, streaks view, realtime, Edge Function push reminders, avatar storage; Android APK `2.0.0` | `main` (the older tag `v2.0.0` marks the backend-only stage) |
