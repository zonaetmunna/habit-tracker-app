# Testing Strategy

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Overview

This document outlines the testing approach for the Habit Tracker application. We follow Test-Driven Development (TDD) principles, ensuring that tests are written before implementation code to guide development and ensure quality.

## Test-Driven Development Workflow

1. **Write a failing test** that defines a desired function
2. **Run the test** to verify it fails
3. **Write the minimum code** to make the test pass
4. **Run the test** to verify it passes
5. **Refactor** the code while ensuring tests continue to pass
6. **Repeat** for each new feature or bug fix

## Testing Levels

### 1. Unit Testing

Tests individual components, functions, and utilities in isolation.

#### Framework

- Jest
- React Native Testing Library

#### Test Scope

- **Utility Functions**: Date utilities, string formatting, calculations
- **Hooks**: Custom React hooks
- **State Management**: Store actions and reducers
- **Components**: Individual UI components

#### Example Unit Tests

```typescript
// Example test for a date utility function
describe('getStreakCount', () => {
  test('returns 0 for empty log array', () => {
    expect(getStreakCount([])).toBe(0);
  });

  test('returns correct streak for consecutive days', () => {
    const logs = [
      { date: '2023-05-01', completed: true },
      { date: '2023-05-02', completed: true },
      { date: '2023-05-03', completed: true },
    ];
    expect(getStreakCount(logs)).toBe(3);
  });

  test('breaks streak on missed day', () => {
    const logs = [
      { date: '2023-05-01', completed: true },
      { date: '2023-05-02', completed: false },
      { date: '2023-05-03', completed: true },
    ];
    expect(getStreakCount(logs)).toBe(1);
  });
});
```

### 2. Component Testing

Verifies that UI components render correctly and handle user interactions.

#### Test Scope

- Rendering
- User interactions (press, change text, etc.)
- Props and state changes
- Accessibility

#### Example Component Test

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import HabitItem from '../components/HabitItem';

describe('HabitItem', () => {
  const mockHabit = {
    id: '123',
    title: 'Meditation',
    completed: false
  };

  const mockToggle = jest.fn();

  test('renders correctly', () => {
    const { getByText } = render(
      <HabitItem habit={mockHabit} onToggle={mockToggle} />
    );

    expect(getByText('Meditation')).toBeTruthy();
  });

  test('calls onToggle when pressed', () => {
    const { getByTestId } = render(
      <HabitItem habit={mockHabit} onToggle={mockToggle} />
    );

    fireEvent.press(getByTestId('habit-checkbox'));
    expect(mockToggle).toHaveBeenCalledWith('123');
  });
});
```

### 3. Integration Testing

Tests combinations of components and their interactions.

#### Test Scope

- Screen components with their child components
- Navigation flows
- Data flow between components

#### Example Integration Test

```typescript
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HabitList from '../screens/HabitList';
import { HabitProvider } from '../context/HabitContext';

describe('HabitList Screen', () => {
  test('adds a new habit', async () => {
    const { getByTestId, getByText, queryByText } = render(
      <HabitProvider>
        <HabitList />
      </HabitProvider>
    );

    // No habit initially
    expect(queryByText('Read a book')).toBeNull();

    // Add a new habit
    fireEvent.press(getByTestId('add-habit-button'));
    fireEvent.changeText(getByTestId('habit-title-input'), 'Read a book');
    fireEvent.press(getByTestId('save-habit-button'));

    // Verify the new habit appears
    await waitFor(() => {
      expect(getByText('Read a book')).toBeTruthy();
    });
  });
});
```

### 4. End-to-End Testing

Tests complete user flows from start to finish.

#### Framework

- Detox

#### Test Scope

- User journeys (registration, habit creation, completion)
- Cross-screen interactions
- Performance under real-world conditions

#### Example E2E Test

```javascript
describe('Habit Tracking Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
    // Login first
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();
  });

  it('should allow creating and completing a habit', async () => {
    // Create a new habit
    await element(by.id('add-habit-button')).tap();
    await element(by.id('habit-title-input')).typeText('Drink water');
    await element(by.id('save-habit-button')).tap();

    // Verify habit was created
    await expect(element(by.text('Drink water'))).toBeVisible();

    // Complete the habit
    await element(by.id('habit-checkbox')).tap();

    // Verify completion status
    await expect(element(by.id('completed-indicator'))).toBeVisible();
  });
});
```

## Test Coverage Goals

- Unit Tests: 80% minimum code coverage
- Component Tests: All UI components
- Integration Tests: All key user flows
- E2E Tests: Critical paths (auth, habit management, tracking)

## Mocking Strategy

- **API Calls**: Mock Supabase responses
- **External Services**: Mock notifications, date/time
- **Navigation**: Mock navigation context
- **Authentication**: Mock auth state

## Continuous Integration

- Run all tests on each pull request
- Block PR merges if tests fail
- Generate and track coverage reports

## Test Environment

- **Development**: Run unit and component tests locally
- **CI/CD Pipeline**: Run all tests automatically
- **Pre-release**: Run E2E tests on staging environment

## Test Data Management

- Use factories to generate test data
- Reset test data between test runs
- Use separate test database for integration tests

## Accessibility Testing

- Test color contrast
- Verify screen reader compatibility
- Ensure proper focus navigation

## Performance Testing

- Load time measurement
- Memory usage monitoring
- Animation smoothness verification

## Test Documentation

- Test cases should be self-documenting
- Include purpose and expected outcome in test descriptions
- Document test data and mocks
