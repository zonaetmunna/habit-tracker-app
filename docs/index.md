# Habit Tracker App Documentation

Welcome to the Habit Tracker App documentation. This index provides links to all documentation resources for the project.

**Current docs** (match the code):

- [How to run](./how-to-run.md): local stack, seed data, checks, troubleshooting
- [Deployment](./deployment.md): Supabase project, Android APK, landing page, seeding, rollback, logs, free-plan limits
- [Features](./features.md): what is done, what was checked and how, what is planned
- [Architecture](./architecture.md): folder map, data model, flows, design decisions

Everything below is the **original v1 plan**, kept for history. Each of those pages starts with a
"Historical" note. Where they differ from the code, `supabase/migrations` is the source of truth for
the schema and RLS.

## 📚 Project Overview

- [Project Overview](./project-overview.md) - Introduction to the app and its purpose
- [README](../README.md) - Project README with quick setup instructions

## 🏗️ Architecture and Design

- [Technical Architecture](./technical-architecture.md) - Detailed technical architecture
- [Database Schema](./database-schema.md) - Database tables, relationships, and policies
- [API Documentation](./api-documentation.md) - API endpoints and usage examples
- [UI Design Guide](./ui-design-guide.md) - Design system and UI components

## 👨‍💻 Development

- [Development Plan](./development-plan.md) - Sprint plan and milestones
- [Environment Setup](./environment-setup.md) - Development environment setup guide
- [Testing Strategy](./testing-strategy.md) - Testing approach and examples
- [Contributing](./CONTRIBUTING.md) - Contribution guidelines

## 📈 Project Management

- [Current Tasks](./current-tasks.md) - Active tasks and progress tracking
- [Changelog](./changelog.md) - Version history and changes

## 🗂️ Documentation Structure

```
docs/
├── index.md                 # This documentation index
├── project-overview.md      # Project overview and goals
├── technical-architecture.md # Technical architecture details
├── development-plan.md      # Development timeline and milestones
├── testing-strategy.md      # Testing approach and guidelines
├── ui-design-guide.md       # UI design system and components
├── database-schema.md       # Database structure and policies
├── api-documentation.md     # API endpoints and usage
├── environment-setup.md     # Setup instructions for developers
├── current-tasks.md         # Current tasks and progress
├── CONTRIBUTING.md          # Contribution guidelines
└── changelog.md             # Project changelog
```

## 📅 Documentation Update Schedule

This documentation should be updated:

- When new features are implemented
- Before each release
- When significant architectural changes occur
- When API endpoints change
- When the database schema is modified

## 📋 Documentation Standards

All documentation should:

- Be clear and concise
- Include examples where appropriate
- Use consistent formatting
- Be kept up-to-date
- Include links to related documents
- Follow Markdown best practices

## 🔄 How to Update Documentation

1. Edit the relevant Markdown file
2. Follow the established format
3. Update the index.md if new files are added
4. Update cross-references between documents

---

Last updated: 2026-12-30
