# Habit Tracker + Leaderboard App

A mobile application that helps users build and track daily habits while competing with others through a global leaderboard system based on streaks and XP.

## Purpose

Most people drop a new habit within a few weeks. Streaks, XP and a friendly leaderboard give a
small daily reason to check in. This app keeps habits on a weekly schedule, counts streaks only on
scheduled days, and reminds you at your local time.

As a portfolio piece it shows "backend in the database" with Supabase: Row Level Security on every
table, streaks and leaderboard as SQL views, XP in a trigger, realtime updates, an Edge Function for
push reminders, and pgTAP tests for the rules.

## Status

v2 (tag `v2.0.0`). Not in a store.

- Backend done and tested: auth, profiles, habits, check-ins, RLS, streaks, XP and levels,
  leaderboard view, reminders due list.
- App: sign up / sign in and today's habits with a check-in toggle work. The habit create/edit,
  tracker and leaderboard screens are still planned (the tab screens are starter placeholders).
- Push reminders need a real phone and a hosted Supabase project; not verified end to end.
- Full list: [docs/features.md](./docs/features.md).

## Features

Habits on a weekly schedule, daily check-ins, streaks counted in scheduled days, xp and levels, a leaderboard view and push reminders at local time. Postgres row security keeps each user's data private. What is done and what is planned: [docs/features.md](./docs/features.md).

## Stack

Expo SDK 52, React Native, Expo Router, NativeWind, Zustand, TypeScript, Supabase (Postgres, Auth,
Realtime, Edge Functions in Deno), Expo push notifications, Jest, pgTAP.

## Folder structure

```
app/                 Expo Router screens: auth/, (drawer)/ (today's habits, starter tabs)
components/          UI, habits/ components, nativewindui
lib/                 Supabase client, auth helpers, push token, date and streak helpers
store/               Zustand stores: user, habits, streaks (with realtime subscribe)
supabase/
  migrations/        schema, RLS, views, triggers
  tests/             pgTAP tests (RLS, streaks, ...)
  functions/         send-reminders Edge Function
  config.toml        local stack (ports 15430-15439)
scripts/             smoke test
docs/                how to run, features, architecture (+ v1 planning docs)
```

## Prerequisites

- Node.js 22+
- pnpm 12 (`packageManager` is `pnpm@12.26.0`; run `corepack enable`)
- Docker (local Supabase stack; the Supabase CLI is a dev dependency)
- Expo Go or a dev build on a phone/emulator. Push notifications need a real phone.

## Quick start

```bash
git clone https://github.com/zonaetmunna/habit-tracker-app.git
cd habit-tracker-app
pnpm install
pnpm exec supabase start        # local Supabase in Docker, API on http://127.0.0.1:15431
pnpm exec supabase status       # copy the API URL and anon key into .env (see .env.example)
pnpm dev
```

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm smoke`, `pnpm build`.
Setup details and troubleshooting: [docs/how-to-run.md](./docs/how-to-run.md).
Architecture: [docs/architecture.md](./docs/architecture.md).

## Environment variables

| File                      | Name                                        | Required  | What it is                                                   | Where to get it             | Example                  |
| ------------------------- | ------------------------------------------- | --------- | ------------------------------------------------------------ | --------------------------- | ------------------------ |
| `.env`                    | `EXPO_PUBLIC_SUPABASE_URL`                  | yes       | Supabase API URL (on a phone use your LAN IP, not 127.0.0.1) | `pnpm exec supabase status` | `http://127.0.0.1:15431` |
| `.env`                    | `EXPO_PUBLIC_SUPABASE_ANON_KEY`             | yes       | Supabase anon (public) key                                   | `pnpm exec supabase status` | `your-anon-key`          |
| `supabase/functions/.env` | `EXPO_ACCESS_TOKEN`                         | no        | Expo token, only if push security is on for the Expo project | expo.dev > Access tokens    | empty                    |
| (set by Supabase)         | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | automatic | Read by the Edge Function; Supabase injects them             | -                           | -                        |

## Documentation

The pages below are the original v1 plan; [docs/index.md](./docs/index.md) says which docs describe the code as it runs today.

- [Project Overview](./docs/project-overview.md)
- [Technical Architecture](./docs/technical-architecture.md)
- [Development Plan](./docs/development-plan.md)
- [Testing Strategy](./docs/testing-strategy.md)
- [UI Design Guide](./docs/ui-design-guide.md)
- [Database Schema](./docs/database-schema.md)
- [API Documentation](./docs/api-documentation.md)
- [Changelog](./docs/changelog.md)

## License

MIT

## Versions

| Version | Stack                                                                             | Where                |
| ------- | --------------------------------------------------------------------------------- | -------------------- |
| v1      | Expo + Supabase client only                                                       | tag `v1.0.0`         |
| v2      | Expo + Supabase schema: RLS, streaks view, realtime, Edge Function push reminders | `main`, tag `v2.0.0` |
