# Technical Architecture

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Architecture Overview

The Habit Tracker app follows a client-server architecture with React Native (Expo) on the frontend and Supabase as the backend service.

```
┌─────────────────┐      ┌─────────────────┐
│                 │      │                 │
│  Mobile Client  │◄────►│    Supabase     │
│  (React Native) │      │    Backend      │
│                 │      │                 │
└─────────────────┘      └─────────────────┘
```

## Frontend Architecture

The application follows a feature-based organization with the following structure:

### Directory Structure

```
habit-tracker/
├── app/                  # Expo Router file-based routing
│   ├── index.tsx         # Home screen
│   ├── habits/           # Habit management screens
│   ├── analytics/        # Analytics screens
│   ├── leaderboard/      # Leaderboard screens
│   ├── profile/          # User profile screens
│   └── settings/         # App settings
├── components/           # Reusable components
│   ├── ui/               # Basic UI components
│   ├── habits/           # Habit-specific components
│   ├── auth/             # Authentication components
│   └── charts/           # Data visualization components
├── lib/                  # Utility functions and hooks
│   ├── supabase.ts       # Supabase client setup
│   ├── date-utils.ts     # Date manipulation utilities
│   └── auth-utils.ts     # Authentication utilities
├── store/                # State management
│   ├── habitStore.ts     # Habit-related state
│   ├── userStore.ts      # User data state
│   └── settingsStore.ts  # App settings state
├── theme/                # Theme configuration
│   ├── colors.ts         # Color palette
│   └── typography.ts     # Typography styles
└── assets/               # Static assets
```

### Component Design

- **Smart vs. Presentational Components**: We separate logic (smart components) from presentation (presentational components)
- **Component Reusability**: Build common UI elements as reusable components
- **Composition**: Use composition over inheritance for component structure

## Backend Architecture (Supabase)

### Database Schema

The database consists of the following tables:

#### Users Table

```
users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

#### Habits Table

```
habits (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  frequency TEXT[], -- Array of days: ["Mon", "Wed", "Fri"]
  reminder_time TIME,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
```

#### Habit Logs Table

```
habit_logs (
  id UUID PRIMARY KEY,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(habit_id, date)
)
```

#### Followers Table

```
followers (
  id UUID PRIMARY KEY,
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
)
```

### Authentication

- Supabase Auth for user registration and login
- Row-level security (RLS) policies for data protection

### API Endpoints

The app will use Supabase's client library to interact with the following endpoints:

1. **Authentication**

   - Sign up, sign in, sign out
   - Password reset
   - Profile management

2. **Habits**

   - Create, read, update, delete habits
   - Get habits for specific day/week

3. **Habit Logs**

   - Mark habits as complete
   - Get completion history

4. **Leaderboard**
   - Get global leaderboard
   - Get followers leaderboard

## State Management

The app uses a centralized store for state management with the following stores:

1. **Habit Store**: Manages habit data and interactions
2. **User Store**: Handles user data and authentication state
3. **Settings Store**: Controls app settings and preferences

## Security Considerations

- Authentication via secure tokens
- Row-level security in Supabase
- Client-side data validation
- Protection against common vulnerabilities (SQL injection, XSS)

## Performance Optimization

- Local caching of data
- Lazy loading of components
- Optimized re-rendering with React.memo and useMemo
- Efficient list rendering with FlatList

## Testing Strategy

- Unit tests for utility functions and hooks
- Component tests for UI elements
- Integration tests for main user flows
- End-to-end tests for critical paths
