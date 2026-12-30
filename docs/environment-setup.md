# Environment Setup Guide

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

This document provides step-by-step instructions for setting up the development environment for the Habit Tracker app.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or newer)
- **pnpm** (v8 or newer)
- **Git**
- **Expo CLI**
- **Supabase CLI** (for local development)
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)

## Initial Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/habit-tracker.git
cd habit-tracker
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Supabase Setup

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and sign in
2. Create a new project
3. Note your project URL and anon key for the `.env.local` file

### 2. Set Up Database Schema

1. Go to the SQL Editor in your Supabase dashboard
2. Copy the SQL scripts from [database-schema.md](./database-schema.md)
3. Execute the scripts to create tables, functions, and policies

### 3. Configure Authentication

1. Go to Authentication settings in Supabase
2. Enable Email/Password sign-in
3. Set up redirect URLs for password recovery (if needed)
4. For local development, add `http://localhost:8081` to allowed redirect URLs

### 4. Set Up Storage

1. Create a storage bucket named `user-avatars` for profile pictures
2. Configure the relevant bucket policies:

   ```sql
   CREATE POLICY "Public profiles are viewable by everyone."
   ON storage.objects FOR SELECT
   USING (bucket_id = 'user-avatars');

   CREATE POLICY "Users can upload their own profile pictures."
   ON storage.objects FOR INSERT
   WITH CHECK (
     bucket_id = 'user-avatars' AND
     auth.uid()::text = (storage.foldername(name))[1]
   );
   ```

## Running the App

### Start Development Server

```bash
pnpm dev
```

### Run on iOS Simulator (macOS only)

```bash
pnpm ios
```

### Run on Android Emulator

```bash
pnpm android
```

### Run in Web Browser (limited functionality)

```bash
pnpm web
```

## Testing

### Run Tests

```bash
pnpm test
```

### Run Tests in Watch Mode

```bash
pnpm test:watch
```

### Generate Test Coverage

```bash
pnpm test:coverage
```

## Debugging

### React DevTools

```bash
pnpm debug
```

### Expo DevTools

Access the Expo DevTools through the browser at the URL shown when running the dev server.

## Troubleshooting

### Common Issues

#### Metro Bundler Port Already in Use

```bash
lsof -i :8081
kill -9 <PID>
```

#### Android Emulator Not Starting

1. Open Android Studio
2. Go to SDK Manager and ensure you have the necessary SDK tools
3. Configure a virtual device in AVD Manager

#### iOS Simulator Not Starting

1. Make sure Xcode is up to date
2. Open Simulator.app directly to check if it launches
3. Run `sudo xcode-select --switch /Applications/Xcode.app`

#### Supabase Connection Issues

1. Verify your environment variables are correct
2. Check if your IP is allowed in the Supabase dashboard
3. Test connection with a simple query:
   ```typescript
   const { data, error } = await supabase.from('users').select('count').single();
   console.log({ data, error });
   ```

## Editor Setup

### VS Code

#### Recommended Extensions

- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- React Native Tools
- Jest

#### Settings.json

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "tailwindCSS.includeLanguages": {
    "typescript": "javascript",
    "typescriptreact": "javascript"
  }
}
```

### WebStorm/IntelliJ IDEA

#### Recommended Plugins

- Tailwind CSS
- Prettier
- ESLint
- Jest

#### Settings

1. Go to Settings > Languages & Frameworks > JavaScript > Prettier
2. Check "On save"
3. Go to Settings > Languages & Frameworks > JavaScript > Code Quality Tools > ESLint
4. Enable "Automatic ESLint configuration"

## CI/CD Setup

When we implement CI/CD, we'll use GitHub Actions:

1. PR checks for linting and tests
2. Automatic builds for preview environments
3. Deployment to Expo/EAS for production builds

## Best Practices

1. Follow the TDD approach described in [testing-strategy.md](./testing-strategy.md)
2. Keep the environment updated:
   ```bash
   pnpm update
   ```
3. Run tests before committing changes
4. Use the Git workflow described in [CONTRIBUTING.md](./CONTRIBUTING.md)

## Next Steps

Once your environment is set up:

1. Familiarize yourself with the codebase structure
2. Review the [technical-architecture.md](./technical-architecture.md) document
3. Check [current-tasks.md](./current-tasks.md) for tasks to work on
4. Run the app and explore its functionality
