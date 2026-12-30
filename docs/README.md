# Habit Tracker + Leaderboard App

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

A mobile application that helps users build and track daily habits while competing with others through a global leaderboard system based on streaks and XP.

![Habit Tracker App Logo](path/to/logo.png)

## 📱 Features

- **🎯 Habit Management**: Create, customize and track daily habits
- **📅 Daily Tracker**: Check off your habits and build streaks
- **📊 Progress Analytics**: Visual charts of your progress over time
- **🏆 Leaderboard**: Compete with others and climb the ranks
- **👤 User Profiles**: Personalize your experience
- **🌙 Dark Mode**: Easy on the eyes at night
- **🔔 Reminders**: Never forget your habits

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or newer)
- pnpm
- Expo CLI
- Supabase account (for backend)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/habit-tracker.git
   cd habit-tracker
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local` with your Supabase credentials.

4. Start the development server:

   ```bash
   pnpm dev
   ```

5. Open the app in your emulator or device using Expo Go.

## 🏗️ Project Structure

```
habit-tracker/
├── app/                  # Expo Router screens
├── components/           # Reusable components
├── lib/                  # Utility functions & hooks
├── store/                # State management
├── theme/                # Theme configuration
├── assets/               # Static assets
└── docs/                 # Documentation
```

## 📖 Documentation

For more detailed documentation, please refer to the following:

- [Project Overview](./project-overview.md)
- [Technical Architecture](./technical-architecture.md)
- [Development Plan](./development-plan.md)
- [Testing Strategy](./testing-strategy.md)
- [UI Design Guide](./ui-design-guide.md)
- [Database Schema](./database-schema.md)
- [API Documentation](./api-documentation.md)
- [Changelog](./changelog.md)

## 🧪 Testing

This project follows Test-Driven Development (TDD) principles:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate test coverage report
pnpm test:coverage
```

## 🚢 Deployment

### Development Build

```bash
eas build --profile development --platform ios
eas build --profile development --platform android
```

### Production Build

```bash
eas build --profile production --platform ios
eas build --profile production --platform android
```

## 🔄 Workflow

1. Create a feature branch from `main`
2. Write tests for the new feature
3. Implement the feature
4. Submit a pull request
5. Code review and automated testing
6. Merge to `main` after approval

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests to ensure they pass
5. Submit a pull request

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct and development process.

## 📋 To-Do

- [x] Project setup and documentation
- [ ] Authentication implementation
- [ ] Habit management
- [ ] Daily tracking
- [ ] Analytics
- [ ] Leaderboard and social features
- [ ] Testing and refinement
- [ ] Production deployment

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## 👨‍💻 Authors

- **Your Name** - _Initial work_ - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- Hat tip to anyone whose code was used
- Inspiration
- etc.
