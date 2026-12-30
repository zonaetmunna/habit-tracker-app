# UI Design Guide

> **Historical (v1 plan).** This page was written before the code and no longer matches it in places (for example SDK versions, NativeWind, setup through the SQL editor, placeholder repo URLs). For the app as it runs today see [how-to-run.md](./how-to-run.md), [deployment.md](./deployment.md), [architecture.md](./architecture.md) and [features.md](./features.md). The schema source of truth is `supabase/migrations`.

## Design Philosophy

The Habit Tracker app embraces a clean, minimalist design that focuses on functionality while providing delightful user experiences. The design aims to:

- **Be intuitive** - Self-explanatory interface with minimal learning curve
- **Provide feedback** - Clear visual cues for user actions
- **Stay consistent** - Uniform patterns across the app
- **Be accessible** - Usable by people with different abilities
- **Feel rewarding** - Celebrate user progress and achievements

## Color Palette

### Primary Colors

- **Primary**: `#5B21B6` (Deep Purple)
- **Primary Light**: `#8B5CF6` (Lighter Purple)
- **Primary Dark**: `#4C1D95` (Darker Purple)

### Accent Colors

- **Accent**: `#F59E0B` (Amber)
- **Success**: `#10B981` (Emerald Green)
- **Error**: `#EF4444` (Red)
- **Warning**: `#F97316` (Orange)
- **Info**: `#3B82F6` (Blue)

### Neutral Colors

- **Background**: `#F9FAFB` (Light Mode) / `#111827` (Dark Mode)
- **Surface**: `#FFFFFF` (Light Mode) / `#1F2937` (Dark Mode)
- **On Background**: `#111827` (Light Mode) / `#F9FAFB` (Dark Mode)
- **On Surface**: `#1F2937` (Light Mode) / `#F3F4F6` (Dark Mode)
- **Divider**: `#E5E7EB` (Light Mode) / `#374151` (Dark Mode)

### Custom Habit Colors

Users can select from the following colors for their habits:

- `#EF4444` (Red)
- `#F97316` (Orange)
- `#F59E0B` (Amber)
- `#10B981` (Emerald)
- `#3B82F6` (Blue)
- `#8B5CF6` (Purple)
- `#EC4899` (Pink)
- `#6B7280` (Gray)

## Typography

### Font Family

- **Primary Font**: System font (SF Pro on iOS, Roboto on Android)

### Font Sizes

- **Display**: 32px (bold)
- **Heading 1**: 24px (bold)
- **Heading 2**: 20px (semibold)
- **Heading 3**: 18px (semibold)
- **Body**: 16px (regular)
- **Caption**: 14px (regular)
- **Small**: 12px (regular)

### Font Weights

- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700

## Spacing System

Based on a 4-point grid:

- **xxxs**: 2px
- **xxs**: 4px
- **xs**: 8px
- **sm**: 12px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **xxl**: 48px
- **xxxl**: 64px

## Component Design

### Buttons

#### Primary Button

- Background: Primary color
- Text: White
- Height: 48px
- Border Radius: 8px
- Padding: 12px 24px

#### Secondary Button

- Background: Transparent
- Border: 1px solid Primary color
- Text: Primary color
- Height: 48px
- Border Radius: 8px
- Padding: 12px 24px

#### Icon Button

- Size: 40px x 40px
- Border Radius: 20px (circular)

### Input Fields

#### Text Input

- Height: 48px
- Border: 1px solid Divider color
- Border Radius: 8px
- Padding: 12px 16px
- Focus: 2px border with Primary color

#### Checkbox

- Size: 24px x 24px
- Border Radius: 4px
- Checked: Primary color background with white checkmark

### Cards

#### Habit Card

- Background: Surface color
- Border Radius: 12px
- Padding: 16px
- Shadow: subtle elevation
- Border-left: 4px solid habit color

#### Stats Card

- Background: Surface color
- Border Radius: 12px
- Padding: 16px
- Shadow: subtle elevation

### Lists

#### Habit List

- Vertical spacing between items: 12px
- List padding: 16px

### Navigation

#### Tab Bar

- Height: 56px
- Active tab: Primary color
- Inactive tab: Neutral gray
- Labels: Caption size

#### Header

- Height: 56px
- Title: Heading 2
- Back button: Icon button

## Icons

- Use SF Symbols on iOS and Material Icons on Android
- Icon sizes:
  - Small: 16px
  - Medium: 24px
  - Large: 32px

## Animations and Transitions

### Habit Completion

- Checkbox check: Spring animation
- Confetti explosion on streak milestones

### Screen Transitions

- Standard platform transitions
- Shared element transitions for detail views

### Progress Indicators

- Smooth circular progress for streak counts
- Progress bar animations for XP gains

## Layouts

### Home Screen

```
┌─────────────────────────┐
│ Header                  │
├─────────────────────────┤
│ Today's Progress        │
│ [Progress Card]         │
├─────────────────────────┤
│ Today's Habits          │
│ ┌─────────────────────┐ │
│ │ Habit 1             │ │
│ ├─────────────────────┤ │
│ │ Habit 2             │ │
│ ├─────────────────────┤ │
│ │ Habit 3             │ │
│ └─────────────────────┘ │
├─────────────────────────┤
│ Quick Add              +│
└─────────────────────────┘
```

### Habit Detail Screen

```
┌─────────────────────────┐
│ ← Habit Detail          │
├─────────────────────────┤
│ Title                   │
│ Icon & Color            │
├─────────────────────────┤
│ Current Streak          │
│ [Streak Card]           │
├─────────────────────────┤
│ History                 │
│ [Calendar View]         │
├─────────────────────────┤
│ Stats                   │
│ [Stats Details]         │
└─────────────────────────┘
```

### Analytics Screen

```
┌─────────────────────────┐
│ Analytics               │
├─────────────────────────┤
│ Overall Progress        │
│ [Summary Card]          │
├─────────────────────────┤
│ Habits by Completion    │
│ [Chart]                 │
├─────────────────────────┤
│ Weekly Trends           │
│ [Chart]                 │
├─────────────────────────┤
│ Streaks                 │
│ [Chart]                 │
└─────────────────────────┘
```

## Responsive Design

- Support various device sizes
- Adjust layout based on screen width
- Maintain consistent spacing and typography

## Accessibility Guidelines

### Color Contrast

- All text meets WCAG AA standards for contrast
- Do not rely on color alone to convey information

### Touch Targets

- Minimum touch target size: 44px x 44px
- Adequate spacing between interactive elements

### Screen Reader Support

- All interactive elements have accessibility labels
- Images have alt text
- Proper heading hierarchy

## Dark Mode

- Support both light and dark modes
- Use semantic colors that adapt automatically
- Test both themes for readability and aesthetics

## Empty States

- Provide helpful illustrations for empty screens
- Include clear calls-to-action
- Use friendly, encouraging messages

## Loading States

- Use skeleton screens for content loading
- Show progress indicators for operations
- Maintain layout stability when loading completes

## Error States

- Clear error messages
- Actionable solutions when possible
- Non-disruptive error presentation
