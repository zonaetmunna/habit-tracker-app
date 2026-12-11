# Habit Tracker + Leaderboard App

A mobile application that helps users build and track daily habits while competing with others through a global leaderboard system based on streaks and XP.

## Features

Habits on a weekly schedule, daily check-ins, streaks counted in scheduled days, xp and levels, a leaderboard view and push reminders at local time. Postgres row security keeps each user's data private. What is done and what is planned: [docs/features.md](./docs/features.md).

## Quick start

```bash
pnpm install
pnpm exec supabase start        # local Supabase in Docker, API on http://127.0.0.1:15431
pnpm exec supabase status       # copy the API URL and anon key into .env (see .env.example)
pnpm dev
```

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm smoke`, `pnpm build`.
Setup details and troubleshooting: [docs/how-to-run.md](./docs/how-to-run.md).
Architecture: [docs/architecture.md](./docs/architecture.md).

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
