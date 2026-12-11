# Habit Tracker + Leaderboard App

A mobile application that helps users build and track daily habits while competing with others through a global leaderboard system based on streaks and XP.

## 📱 Features

- **🎯 Habit Management**: Create, customize and track daily habits
- **📅 Daily Tracker**: Check off your habits and build streaks
- **📊 Progress Analytics**: Visual charts of your progress over time
- **🏆 Leaderboard**: Compete with others and climb the ranks
- **👤 User Profiles**: Personalize your experience
- **🌙 Dark Mode**: Easy on the eyes at night
- **🔔 Reminders**: Never forget your habits

## 🚀 Quick Start

```bash
# Local Supabase (needs Docker and the Supabase CLI)
supabase start
supabase db reset                       # applies supabase/migrations
supabase functions deploy send-reminders

# App
pnpm install
pnpm start
```

Copy `.env.example` to `.env` and fill in the URL and anon key that `supabase start` prints.
Setup details and troubleshooting: [docs/how-to-run.md](./docs/how-to-run.md).
Architecture: [docs/architecture.md](./docs/architecture.md). Feature status: [docs/features.md](./docs/features.md).

## 📖 Documentation

For comprehensive documentation, please see the [documentation folder](./docs/):

- [Project Overview](./docs/project-overview.md)
- [Technical Architecture](./docs/technical-architecture.md)
- [Development Plan](./docs/development-plan.md)
- [Testing Strategy](./docs/testing-strategy.md)
- [UI Design Guide](./docs/ui-design-guide.md)
- [Database Schema](./docs/database-schema.md)
- [API Documentation](./docs/api-documentation.md)
- [Changelog](./docs/changelog.md)

## 📝 License

MIT

## Versions

| Version | Stack | Where |
|---|---|---|
| v1 | Expo + Supabase client only | tag `v1.0.0` |
| v2 | Expo + Supabase schema: RLS, streaks view, realtime, Edge Function push reminders | branch `v2` (becomes `main`, tag `v2.0.0`) |
