# Habit Tracker + Leaderboard App - Project Overview

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Introduction

The Habit Tracker + Leaderboard App is a mobile application designed to help users build and maintain positive habits while engaging in friendly competition via a global leaderboard. The app combines personal habit tracking with social gamification elements to increase user motivation and engagement.

## Purpose

This app aims to solve the common problem of habit formation and maintenance by:

- Providing a structured system to track daily habits
- Creating accountability through streaks and visual progress
- Adding motivation through gamification (XP, levels, leaderboards)
- Facilitating community engagement and healthy competition

## Key Features

- **Habit Management:** Create, customize, and track daily habits
- **Daily Tracker:** Intuitive interface to complete daily habits
- **Analytics:** Visual representations of progress and streaks
- **Leaderboard:** Compete with others based on XP and streaks
- **User Profiles:** Customizable profiles with achievements and stats
- **Authentication:** Secure user authentication via Supabase
- **Settings:** Personalization options including notifications and themes

## Technology Stack

- **Frontend:** React Native with Expo
- **Backend:** Supabase for authentication, database, and real-time functionality
- **State Management:** [TBD - Redux, Zustand, or Context API]
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **Testing:** Jest and React Native Testing Library

## Target Platforms

- iOS
- Android

## Success Metrics

- User retention (daily active users)
- Habit completion rate
- Average streak length
- Social engagement (leaderboard participation)
