# Contributing to Habit Tracker App

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

Thank you for considering contributing to the Habit Tracker App! This document outlines the process for contributing to the project.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the best possible outcome for the project
- Show empathy towards other community members

## How Can I Contribute?

### Reporting Bugs

1. **Check existing issues** to verify that the bug hasn't already been reported
2. **Create a detailed bug report** using the bug report template
3. Include:
   - Clear title and description
   - Steps to reproduce
   - Expected vs. actual behavior
   - Screenshots or videos if applicable
   - Device information (OS, device model, app version)

### Suggesting Features

1. **Check existing feature requests** to avoid duplicates
2. **Create a detailed feature request** using the feature request template
3. Include:
   - Clear title and description
   - Problem the feature solves
   - Proposed solution
   - Alternative solutions considered
   - Mockups or wireframes (if applicable)

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/your-feature-name`)
3. **Write tests first** following TDD principles
4. **Implement your changes**
5. **Run tests** and ensure they pass
6. **Update documentation** as needed
7. **Submit a pull request**

## Development Workflow

### Setting Up Development Environment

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

4. Set up Supabase:

   - Create a Supabase project
   - Run the SQL scripts from the database schema documentation
   - Update your `.env.local` with Supabase credentials

5. Start the development server:
   ```bash
   pnpm dev
   ```

### Testing

We follow Test-Driven Development (TDD) principles:

1. **Write a failing test** that defines the desired functionality
2. **Implement the minimum code** to make the test pass
3. **Refactor** while ensuring tests continue to pass

```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate test coverage report
pnpm test:coverage
```

### Code Style

- Follow the TypeScript style guide
- Use ESLint and Prettier for code formatting
- Document public functions, classes, and components
- Use meaningful variable and function names
- Keep functions small and focused on a single task

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code changes that neither fix bugs nor add features
- `test`: Adding or modifying tests
- `chore`: Changes to the build process, dependencies, etc.

Examples:

```
feat(habits): add habit creation form
fix(auth): resolve login issue on iOS devices
docs(readme): update installation instructions
```

### Branch Naming

- `feature/<feature-name>` for new features
- `fix/<bug-name>` for bug fixes
- `docs/<documentation-change>` for documentation updates
- `refactor/<refactor-description>` for code refactoring

## Pull Request Process

1. Ensure your code passes all tests
2. Update documentation as needed
3. Fill out the pull request template completely
4. Request a review from a maintainer
5. Address any feedback or review comments
6. Once approved, a maintainer will merge your PR

## Release Process

1. Maintainers will create release branches from `main`
2. Version numbers follow [Semantic Versioning](https://semver.org/)
3. Changelog is updated with each release
4. Release notes are created for each version

## Additional Resources

- [Technical Architecture](./technical-architecture.md)
- [Testing Strategy](./testing-strategy.md)
- [UI Design Guide](./ui-design-guide.md)
- [Database Schema](./database-schema.md)
- [API Documentation](./api-documentation.md)

## Questions?

If you have any questions about contributing, please open an issue with the label "question".

Thank you for helping make this project better!
