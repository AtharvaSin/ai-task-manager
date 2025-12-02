# AI Task Manager - Mobile Implementation Blueprint

## Part 1: Foundation, Design System, Navigation & Screen Specifications

**Document Version:** 1.0
**Last Updated:** December 1, 2025
**Status:** Implementation Ready

---

## Table of Contents - Part 1

1. [Executive Summary](#section-1-executive-summary)
2. [Design System Translation](#section-2-design-system-translation)
3. [Navigation Architecture](#section-3-navigation-architecture)
4. [Screen Specifications](#section-4-screen-specifications)
5. [Component Library](#section-5-component-library)

---

# Section 1: Executive Summary

## 1.1 Vision Statement

Transform the AI Task Manager web experience into a native mobile application that leverages mobile-specific affordances—gestures, haptics, biometrics, and notifications—while maintaining the productivity-focused, AI-enhanced experience users expect.

**Design Philosophy:** Things 3-inspired minimalism—content over decoration, generous whitespace, delightful micro-interactions, and an Apple Design Award-worthy aesthetic.

## 1.2 Project Goals

| Goal | Description | Success Metric |
|------|-------------|----------------|
| **Seamless Experience** | Feature parity with web app | 100% core feature coverage |
| **Native Feel** | Platform-appropriate interactions | 4.5+ App Store rating |
| **Sub-second Tasks** | Instant task creation | <1s from tap to saved |
| **Offline Capable** | Basic offline support | View & create tasks offline |
| **AI Integration** | Smart features on mobile | AI features work identically |

## 1.3 Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    TECHNOLOGY STACK                          │
├─────────────────────────────────────────────────────────────┤
│  Framework        │  React Native + Expo SDK 54+            │
│  Language         │  TypeScript 5.x                         │
│  Navigation       │  Expo Router (file-based)               │
│  State (Server)   │  TanStack Query (React Query) 5.x       │
│  State (Client)   │  Zustand 4.x                            │
│  Local Storage    │  expo-sqlite + AsyncStorage             │
│  Styling          │  NativeWind 4.x (Tailwind for RN)       │
│  Forms            │  React Hook Form + Zod                  │
│  HTTP Client      │  Axios 1.x                              │
│  Animations       │  React Native Reanimated 3.x            │
│  Gestures         │  React Native Gesture Handler 2.x       │
│  Icons            │  Lucide React Native                    │
└─────────────────────────────────────────────────────────────┘
```

## 1.4 Target Platforms

| Platform | Minimum Version | Target Devices |
|----------|-----------------|----------------|
| **iOS** | iOS 15.0+ | iPhone 8 and later |
| **Android** | Android 10 (API 29)+ | Modern Android phones |

## 1.5 Implementation Checklist

- [ ] Project initialized with Expo
- [ ] TypeScript configured
- [ ] Navigation structure set up
- [ ] Design system implemented
- [ ] Base components created
- [ ] API integration complete
- [ ] All screens implemented
- [ ] Offline support added
- [ ] Testing complete
- [ ] App store submission ready

---

# Section 2: Design System Translation

## 2.1 Color System

### 2.1.1 Light Mode Palette

```
┌─────────────────────────────────────────────────────────────┐
│                    LIGHT MODE COLORS                         │
├─────────────────────────────────────────────────────────────┤
│  Token              │  HSL Value         │  Hex      │ Usage │
├─────────────────────────────────────────────────────────────┤
│  background         │  40 30% 98%        │  #FDFCFA  │ Screens│
│  foreground         │  200 30% 15%       │  #1A2B36  │ Text   │
│  card               │  40 25% 99%        │  #FEFEFE  │ Cards  │
│  card-foreground    │  200 30% 15%       │  #1A2B36  │ Card txt│
│  primary            │  160 45% 40%       │  #3D9970  │ Actions│
│  primary-foreground │  0 0% 100%         │  #FFFFFF  │ On prim│
│  secondary          │  40 20% 94%        │  #F5F3EF  │ Second │
│  muted              │  40 15% 92%        │  #EDEAE5  │ Muted  │
│  muted-foreground   │  200 15% 45%       │  #5E7080  │ Subtle │
│  accent (AI)        │  280 50% 55%       │  #9B59B6  │ AI feat│
│  destructive        │  0 72% 51%         │  #E74C3C  │ Delete │
│  border             │  40 20% 88%        │  #E5E0D8  │ Borders│
└─────────────────────────────────────────────────────────────┘
```

### 2.1.2 Dark Mode Palette

```
┌─────────────────────────────────────────────────────────────┐
│                    DARK MODE COLORS                          │
├─────────────────────────────────────────────────────────────┤
│  Token              │  HSL Value         │  Hex      │ Usage │
├─────────────────────────────────────────────────────────────┤
│  background         │  200 25% 10%       │  #141D24  │ Screens│
│  foreground         │  40 20% 92%        │  #EDE9E3  │ Text   │
│  card               │  200 20% 13%       │  #1A252E  │ Cards  │
│  card-foreground    │  40 20% 90%        │  #E8E3DC  │ Card txt│
│  primary            │  160 50% 50%       │  #40C090  │ Actions│
│  primary-foreground │  200 30% 10%       │  #121C24  │ On prim│
│  secondary          │  200 20% 15%       │  #1E2A34  │ Second │
│  muted              │  200 15% 18%       │  #252F38  │ Muted  │
│  muted-foreground   │  40 10% 60%        │  #9E968C  │ Subtle │
│  accent (AI)        │  280 55% 65%       │  #B07CC6  │ AI feat│
│  destructive        │  0 65% 55%         │  #D9534F  │ Delete │
│  border             │  200 15% 22%       │  #2D3840  │ Borders│
└─────────────────────────────────────────────────────────────┘
```

### 2.1.3 Priority Colors (Both Modes)

```
┌─────────────────────────────────────────────────────────────┐
│                    PRIORITY COLORS                           │
├─────────────────────────────────────────────────────────────┤
│  Priority    │  Light Hex   │  Dark Hex    │  Semantic      │
├─────────────────────────────────────────────────────────────┤
│  Low         │  #2ECC71     │  #27AE60     │  Green - Calm  │
│  Medium      │  #F1C40F     │  #F39C12     │  Amber - Notice│
│  High        │  #E67E22     │  #D35400     │  Orange - Alert│
│  Urgent      │  #E74C3C     │  #C0392B     │  Red - Critical│
└─────────────────────────────────────────────────────────────┘
```

### 2.1.4 Theme Provider Implementation

```typescript
// theme/colors.ts
export const lightColors = {
  background: '#FDFCFA',
  foreground: '#1A2B36',
  card: '#FEFEFE',
  cardForeground: '#1A2B36',
  primary: '#3D9970',
  primaryForeground: '#FFFFFF',
  secondary: '#F5F3EF',
  secondaryForeground: '#1A2B36',
  muted: '#EDEAE5',
  mutedForeground: '#5E7080',
  accent: '#9B59B6',
  accentForeground: '#FFFFFF',
  destructive: '#E74C3C',
  destructiveForeground: '#FFFFFF',
  border: '#E5E0D8',
  input: '#E5E0D8',
  ring: '#3D9970',
  // Priority
  priorityLow: '#2ECC71',
  priorityMedium: '#F1C40F',
  priorityHigh: '#E67E22',
  priorityUrgent: '#E74C3C',
};

export const darkColors = {
  background: '#141D24',
  foreground: '#EDE9E3',
  card: '#1A252E',
  cardForeground: '#E8E3DC',
  primary: '#40C090',
  primaryForeground: '#121C24',
  secondary: '#1E2A34',
  secondaryForeground: '#E8E3DC',
  muted: '#252F38',
  mutedForeground: '#9E968C',
  accent: '#B07CC6',
  accentForeground: '#FFFFFF',
  destructive: '#D9534F',
  destructiveForeground: '#FFFFFF',
  border: '#2D3840',
  input: '#2D3840',
  ring: '#40C090',
  // Priority
  priorityLow: '#27AE60',
  priorityMedium: '#F39C12',
  priorityHigh: '#D35400',
  priorityUrgent: '#C0392B',
};
```

### Implementation Checklist - Colors
- [ ] Create `theme/colors.ts` with light/dark palettes
- [ ] Implement ThemeProvider with useColorScheme hook
- [ ] Test contrast ratios (4.5:1 minimum for text)
- [ ] Verify priority colors are distinguishable
- [ ] Test on actual iOS and Android devices

---

## 2.2 Typography System

### 2.2.1 Type Scale

```
┌─────────────────────────────────────────────────────────────┐
│                    TYPOGRAPHY SCALE                          │
├─────────────────────────────────────────────────────────────┤
│  Name         │  Size  │  Line Height │  Weight  │  Usage   │
├─────────────────────────────────────────────────────────────┤
│  display      │  32pt  │  40pt        │  Bold    │  Hero    │
│  title1       │  28pt  │  36pt        │  Bold    │  Screen  │
│  title2       │  24pt  │  32pt        │  Semibold│  Section │
│  title3       │  20pt  │  28pt        │  Semibold│  Card    │
│  headline     │  18pt  │  24pt        │  Semibold│  Emphasis│
│  body         │  16pt  │  24pt        │  Regular │  Content │
│  callout      │  15pt  │  22pt        │  Regular │  UI elem │
│  subhead      │  14pt  │  20pt        │  Regular │  Labels  │
│  footnote     │  13pt  │  18pt        │  Regular │  Hints   │
│  caption      │  12pt  │  16pt        │  Regular │  Metadata│
│  caption2     │  11pt  │  14pt        │  Regular │  Tiny    │
└─────────────────────────────────────────────────────────────┘
```

### 2.2.2 Font Families

```typescript
// theme/typography.ts
export const fontFamilies = {
  // iOS will use SF Pro automatically
  // Android will use Roboto automatically
  regular: 'System',
  medium: 'System',
  semibold: 'System',
  bold: 'System',
};

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: fontWeights.bold,
  },
  title1: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: fontWeights.bold,
  },
  title2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: fontWeights.semibold,
  },
  title3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
  },
  headline: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: fontWeights.regular,
  },
  callout: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: fontWeights.regular,
  },
  subhead: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: fontWeights.regular,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: fontWeights.regular,
  },
  caption2: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeights.regular,
  },
};
```

### Implementation Checklist - Typography
- [ ] Create `theme/typography.ts`
- [ ] Test Dynamic Type scaling (iOS)
- [ ] Verify font rendering on both platforms
- [ ] Ensure minimum 16pt for body text
- [ ] Test with accessibility font sizes

---

## 2.3 Spacing System

### 2.3.1 8-Point Grid

```
┌─────────────────────────────────────────────────────────────┐
│                    SPACING TOKENS                            │
├─────────────────────────────────────────────────────────────┤
│  Token    │  Value  │  Usage                                │
├─────────────────────────────────────────────────────────────┤
│  xs       │  4px    │  Icon padding, tight gaps             │
│  sm       │  8px    │  Inline spacing, chip padding         │
│  md       │  16px   │  Standard padding, gaps               │
│  lg       │  24px   │  Section spacing                      │
│  xl       │  32px   │  Major breaks                         │
│  2xl      │  48px   │  Screen horizontal margins            │
│  3xl      │  64px   │  Large separations                    │
└─────────────────────────────────────────────────────────────┘
```

```typescript
// theme/spacing.ts
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

// Common layout values
export const layout = {
  screenPaddingHorizontal: 16,
  screenPaddingVertical: 16,
  cardPadding: 16,
  cardBorderRadius: 12,
  buttonHeight: 48,
  inputHeight: 48,
  tabBarHeight: 49, // iOS standard
  headerHeight: 44,
};
```

---

## 2.4 Border Radius System

```
┌─────────────────────────────────────────────────────────────┐
│                    BORDER RADIUS                             │
├─────────────────────────────────────────────────────────────┤
│  Token    │  Value  │  Usage                                │
├─────────────────────────────────────────────────────────────┤
│  none     │  0      │  No rounding                          │
│  sm       │  6px    │  Small elements (badges)              │
│  md       │  8px    │  Inputs, small buttons                │
│  lg       │  12px   │  Cards, standard buttons              │
│  xl       │  16px   │  Large cards, modals                  │
│  2xl      │  24px   │  Pills, floating elements             │
│  full     │  9999px │  Circular (FAB, avatars)              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2.5 Elevation / Shadow System

### 2.5.1 iOS Shadows

```typescript
// theme/shadows.ts (iOS)
export const iosShadows = {
  none: {},
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
};
```

### 2.5.2 Android Elevation

```typescript
// theme/shadows.ts (Android)
export const androidElevation = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 8,
  xl: 12,
};
```

### Implementation Checklist - Design Tokens
- [ ] Create `theme/spacing.ts`
- [ ] Create `theme/borderRadius.ts`
- [ ] Create `theme/shadows.ts` with platform checks
- [ ] Create unified `theme/index.ts` export
- [ ] Test shadows on both platforms

---

# Section 3: Navigation Architecture

## 3.1 Navigation Structure Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    NAVIGATION TREE                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  RootNavigator                                               │
│  ├── AuthStack (unauthenticated)                            │
│  │   ├── WelcomeScreen                                      │
│  │   ├── LoginScreen                                        │
│  │   └── RegisterScreen                                     │
│  │                                                          │
│  └── MainStack (authenticated)                              │
│      ├── TabNavigator                                       │
│      │   ├── DashboardTab                                   │
│      │   │   └── DashboardScreen                            │
│      │   │                                                  │
│      │   ├── TasksTab                                       │
│      │   │   ├── TaskListScreen                             │
│      │   │   └── TaskDetailScreen                           │
│      │   │                                                  │
│      │   ├── TodayTab (AI Planner)                          │
│      │   │   └── DailyPlannerScreen                         │
│      │   │                                                  │
│      │   └── MoreTab                                        │
│      │       ├── MoreMenuScreen                             │
│      │       ├── CalendarScreen                             │
│      │       ├── MeetingDetailScreen                        │
│      │       ├── JournalListScreen                          │
│      │       ├── JournalDetailScreen                        │
│      │       ├── InsightsScreen                             │
│      │       └── SettingsScreen                             │
│      │                                                      │
│      └── ModalStack (presented over tabs)                   │
│          ├── QuickAddTaskSheet                              │
│          ├── CreateTaskScreen                               │
│          ├── CreateMeetingScreen                            │
│          └── CreateJournalScreen                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 3.2 Tab Bar Specification

### 3.2.1 Tab Configuration

```
┌─────────────────────────────────────────────────────────────┐
│                    BOTTOM TAB BAR                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌──────────┬──────────┬──────────┬──────────┐            │
│   │   Home   │  Tasks   │  Today   │   More   │            │
│   │    🏠    │    ☐     │    ✨    │    ≡     │            │
│   └──────────┴──────────┴──────────┴──────────┘            │
│                                                              │
│   Position 1: Dashboard (Home icon)                         │
│   Position 2: Tasks (Checkbox icon)                         │
│   Position 3: Today - AI Planner (Sparkles icon)           │
│   Position 4: More (Menu icon)                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3.2.2 Tab Bar Styling

```typescript
// navigation/TabNavigator.tsx
const tabBarOptions = {
  tabBarStyle: {
    height: Platform.OS === 'ios' ? 85 : 60,
    paddingBottom: Platform.OS === 'ios' ? 30 : 8,
    paddingTop: 8,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.mutedForeground,
  tabBarLabelStyle: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabBarIconStyle: {
    marginBottom: -4,
  },
};
```

### 3.2.3 Tab Icons

| Tab | Icon (Outline) | Icon (Filled) | Size |
|-----|----------------|---------------|------|
| Dashboard | `home` | `home` (filled) | 24px |
| Tasks | `square-check` | `square-check` (filled) | 24px |
| Today | `sparkles` | `sparkles` (filled) | 24px |
| More | `menu` | `menu` | 24px |

### Implementation Checklist - Tab Bar
- [ ] Create TabNavigator component
- [ ] Configure tab bar styling per platform
- [ ] Implement icon switching (outline/filled)
- [ ] Add haptic feedback on tab selection
- [ ] Handle safe area insets
- [ ] Test on devices with home indicator

---

## 3.3 Gesture Navigation

### 3.3.1 Task List Swipe Actions

```
┌─────────────────────────────────────────────────────────────┐
│                    SWIPE GESTURES                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  SWIPE RIGHT (Positive Actions)                             │
│  ─────────────────────────────────────────────────────────  │
│  │←─── Short (30%) ───→│                                    │
│  │        ✓            │  Mark Complete (Green)             │
│  │     COMPLETE        │  Haptic: notificationSuccess       │
│  └─────────────────────┘                                    │
│                                                              │
│  │←─────── Long (60%) ──────→│                              │
│  │           ▶                │  Start Task (Blue)          │
│  │         START              │  Haptic: impactMedium       │
│  └────────────────────────────┘                             │
│                                                              │
│  SWIPE LEFT (Negative/Neutral Actions)                      │
│  ─────────────────────────────────────────────────────────  │
│  │←─── Short (30%) ───→│                                    │
│  │        ⏰           │  Postpone to Tomorrow (Orange)     │
│  │     TOMORROW        │  Haptic: impactLight               │
│  └─────────────────────┘                                    │
│                                                              │
│  │←─────── Long (60%) ──────→│                              │
│  │           🗑                │  Delete (Red)               │
│  │        DELETE              │  Haptic: notificationWarning│
│  │  (Shows undo toast)        │  Auto-undo: 5 seconds       │
│  └────────────────────────────┘                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3.3.2 Global Gestures

| Gesture | Location | Action | Feedback |
|---------|----------|--------|----------|
| Pull down | Any list | Refresh data | Haptic on release |
| Swipe right | Screen edge | Go back | Native transition |
| Long press | Task item | Show context menu | Haptic light |
| Pinch | Calendar | Zoom time scale | Visual zoom |

### Implementation Checklist - Gestures
- [ ] Install react-native-gesture-handler
- [ ] Create SwipeableRow component
- [ ] Implement swipe thresholds (30%/60%)
- [ ] Add haptic feedback per gesture
- [ ] Create undo toast component
- [ ] Test gesture conflicts

---

## 3.4 Quick Actions

### 3.4.1 App Icon Quick Actions (3D Touch / Long Press)

```typescript
// Quick actions configuration
const quickActions = [
  {
    type: 'new_task',
    title: 'New Task',
    subtitle: 'Create a task quickly',
    icon: 'plus.circle.fill', // iOS SF Symbol
  },
  {
    type: 'whats_next',
    title: "What's Next?",
    subtitle: 'See your next scheduled item',
    icon: 'arrow.right.circle.fill',
  },
  {
    type: 'daily_plan',
    title: 'Daily Plan',
    subtitle: 'View AI-generated schedule',
    icon: 'sparkles',
  },
];
```

### Implementation Checklist - Quick Actions
- [ ] Configure expo-quick-actions
- [ ] Implement deep linking for each action
- [ ] Test on iOS (3D Touch and long press)
- [ ] Test on Android (App Shortcuts)

---

# Section 4: Screen Specifications

## 4.1 Dashboard Screen

### 4.1.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Good morning, Alex! ☀️                                     │
│   Sunday, December 1                                         │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   ┌───────────────────────────────────────────────────┐     │
│   │  ✨ AI Daily Briefing                              │     │
│   │  ─────────────────────────────────────────────────│     │
│   │  You have 4 tasks and 2 meetings today.           │     │
│   │  Your focus time is between 9-11 AM.              │     │
│   │                                                    │     │
│   │  [View Daily Plan →]                              │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│   │   12    │ │    3    │ │    2    │ │   87%   │          │
│   │ Pending │ │ Due     │ │Meetings │ │  Done   │          │
│   │  tasks  │ │ today   │ │ today   │ │  week   │          │
│   └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   Upcoming Tasks                              [See All →]   │
│   ┌───────────────────────────────────────────────────┐     │
│   │ 🔴 ○ Call mom                         Due: Today  │     │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟡 ○ Finish quarterly report          Due: Today  │     │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Review team PRs                  Due: Tomorrow│    │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   Today's Meetings                            [See All →]   │
│   ┌───────────────────────────────────────────────────┐     │
│   │ 10:00  Team Standup                    30 min     │     │
│   ├───────────────────────────────────────────────────┤     │
│   │ 14:00  Design Review                   1 hour     │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│                              ┌─────┐                        │
│                              │  +  │  ← FAB                 │
│                              └─────┘                        │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### 4.1.2 Component Breakdown

| Component | Description | Props |
|-----------|-------------|-------|
| `GreetingHeader` | Shows time-based greeting + date | `userName: string` |
| `AIBriefingCard` | AI summary with gradient border | `briefing: AIBriefing` |
| `QuickStatsRow` | 4 metric cards in horizontal scroll | `stats: Stats[]` |
| `TaskPreviewList` | Shows 3 upcoming tasks | `tasks: Task[]`, `onSeeAll` |
| `MeetingPreviewList` | Shows today's meetings | `meetings: Meeting[]` |
| `FloatingActionButton` | Persistent + button | `onPress: () => void` |

### 4.1.3 Data Requirements

```typescript
interface DashboardData {
  user: {
    name: string;
  };
  aiBriefing: {
    summary: string;
    focusTimeStart?: string;
    focusTimeEnd?: string;
  };
  stats: {
    pendingTasks: number;
    dueToday: number;
    meetingsToday: number;
    weeklyCompletion: number;
  };
  upcomingTasks: Task[];
  todaysMeetings: Meeting[];
}
```

### 4.1.4 Interactions

| Element | Gesture | Action |
|---------|---------|--------|
| AI Briefing Card | Tap | Navigate to Daily Planner |
| Stat Card | Tap | Navigate to filtered list |
| Task Item | Tap | Navigate to Task Detail |
| Task Checkbox | Tap | Complete task (with haptic) |
| Meeting Item | Tap | Navigate to Meeting Detail |
| FAB | Tap | Open Quick Add sheet |
| Screen | Pull down | Refresh all data |

### Implementation Checklist - Dashboard
- [ ] Create DashboardScreen component
- [ ] Implement GreetingHeader with time logic
- [ ] Build AIBriefingCard with gradient border
- [ ] Create QuickStatsRow (horizontal scroll)
- [ ] Implement TaskPreviewList
- [ ] Implement MeetingPreviewList
- [ ] Add FloatingActionButton
- [ ] Connect to API with React Query
- [ ] Add pull-to-refresh
- [ ] Add skeleton loading states
- [ ] Test on iOS
- [ ] Test on Android

---

## 4.2 Task List Screen

### 4.2.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│   Tasks                                    [Filter] [Sort]  │
├─────────────────────────────────────────────────────────────┤
│   ┌───────────────────────────────────────────────────┐     │
│   │ 🔍  Search tasks...                               │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   [All] [To Do] [In Progress] [Completed]  ← Scrollable    │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   Today · 3 tasks                                           │
│   ┌───────────────────────────────────────────────────┐     │
│   │ 🔴 ○ Call mom                              3:00 PM│→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟡 ○ Finish quarterly report                  EOD │→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Buy groceries                              - │→    │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Tomorrow · 2 tasks                                        │
│   ┌───────────────────────────────────────────────────┐     │
│   │ 🟡 ○ Team meeting                         10:00 AM│→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Review John's PR                           - │→    │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   This Week · 4 tasks                                       │
│   ┌───────────────────────────────────────────────────┐     │
│   │ 🟡 ○ Prepare presentation                    Wed  │→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Update documentation                    Thu  │→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Code review                             Fri  │→    │
│   ├───────────────────────────────────────────────────┤     │
│   │ 🟢 ○ Weekly report                           Fri  │→    │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│                              ┌─────┐                        │
│                              │  +  │                        │
│                              └─────┘                        │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### 4.2.2 Component Breakdown

| Component | Description | Props |
|-----------|-------------|-------|
| `SearchInput` | Search with debounce | `value`, `onChange`, `placeholder` |
| `FilterChips` | Horizontal status filter | `options`, `selected`, `onSelect` |
| `SectionHeader` | Collapsible section title | `title`, `count`, `isExpanded` |
| `TaskListItem` | Swipeable task row | `task`, `onComplete`, `onDelete` |
| `PriorityIndicator` | Colored dot | `priority: 'low'|'medium'|'high'|'urgent'` |
| `DueDateLabel` | Smart date display | `date: Date`, `isOverdue: boolean` |
| `EmptyState` | No tasks illustration | `title`, `description`, `action` |

### 4.2.3 Swipeable Task Item Detail

```
┌─────────────────────────────────────────────────────────────┐
│  TASK LIST ITEM ANATOMY                                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Normal State:                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  🔴  ○  Task title here                    3:00 PM  │   │
│   │      │  └─ Title (body, primary color)    └─ Due    │   │
│   │      └─ Checkbox (24x24, tappable area 44x44)       │   │
│   │  └─ Priority indicator (12px dot)                   │   │
│   └─────────────────────────────────────────────────────┘   │
│   Height: 56dp | Touch target: 44x44 for checkbox          │
│                                                              │
│   Swiped Right (Complete):                                  │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ ████████  ✓  COMPLETE  ████████│ Task title...     │   │
│   │ ← Green background with check → │                   │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                              │
│   Swiped Left (Delete):                                     │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ Task title...      │████████  🗑  DELETE  ████████│   │
│   │                    │ ← Red background with trash → │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.2.4 Filter & Sort Options

**Status Filters:**
- All (default)
- To Do
- In Progress
- Completed

**Sort Options:**
- Due Date (default)
- Priority
- Created Date
- Alphabetical

### Implementation Checklist - Task List
- [ ] Create TaskListScreen component
- [ ] Implement SearchInput with debounce
- [ ] Build FilterChips (horizontal scroll)
- [ ] Create SectionHeader (collapsible)
- [ ] Build TaskListItem with swipe
- [ ] Implement swipe-to-complete
- [ ] Implement swipe-to-delete with undo
- [ ] Add pull-to-refresh
- [ ] Implement infinite scroll (if needed)
- [ ] Create EmptyState component
- [ ] Add skeleton loading
- [ ] Test swipe gestures on both platforms

---

## 4.3 Quick Add Task Sheet

### 4.3.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░ (Dimmed Background) ░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
├─────────────────────────────────────────────────────────────┤
│                        ▔▔▔▔▔                                │
│                    (drag handle)                            │
│                                                              │
│   ✨ New Task                                    [✕ Close]  │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │                                                    │     │
│   │  What needs to be done?                           │     │
│   │                                                    │     │
│   │  Try: "Call mom tomorrow at 3pm"                  │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  ✨ AI Preview:                                    │     │
│   │  Title: Call mom                                   │     │
│   │  Due: Tomorrow, 3:00 PM                           │     │
│   │  Priority: Medium                                  │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Quick Options                                             │
│   [Today] [Tomorrow] [Next Week] [No Date]                 │
│                                                              │
│   [▼ More options]                                          │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  Priority    [Low] [Medium] [High] [Urgent]         │   │
│   │  Project     [Select project ▼]                     │   │
│   │  Notes       [Add notes...]                         │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │              ✨ Create Task                        │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ─────────────────────────────────────────────────────     │
│                    (Safe Area)                              │
└─────────────────────────────────────────────────────────────┘
```

### 4.3.2 Component Breakdown

| Component | Description | Props |
|-----------|-------------|-------|
| `BottomSheet` | Draggable sheet container | `isOpen`, `onClose`, `snapPoints` |
| `SmartTextInput` | AI-powered input | `value`, `onChange`, `onParse` |
| `AIPreviewCard` | Shows parsed result | `preview: ParsedTask` |
| `QuickDateChips` | Date selection | `onSelect: (date) => void` |
| `PrioritySelector` | Priority buttons | `value`, `onChange` |
| `ExpandableSection` | Collapsible advanced | `title`, `children` |

### 4.3.3 AI Parsing Flow

```
User types: "Call mom tomorrow at 3pm high priority"
                          │
                          ▼
              ┌─────────────────────┐
              │  Debounce (300ms)   │
              └─────────────────────┘
                          │
                          ▼
              ┌─────────────────────┐
              │  API: POST /ai/     │
              │  parse-task         │
              └─────────────────────┘
                          │
                          ▼
              ┌─────────────────────┐
              │  Show AI Preview    │
              │  Card with parsed   │
              │  values             │
              └─────────────────────┘
                          │
                          ▼
              User confirms → Create Task
```

### Implementation Checklist - Quick Add
- [ ] Create BottomSheet component
- [ ] Implement drag-to-dismiss
- [ ] Build SmartTextInput
- [ ] Implement AI parsing API call
- [ ] Create AIPreviewCard
- [ ] Build QuickDateChips
- [ ] Create PrioritySelector
- [ ] Implement ExpandableSection
- [ ] Handle keyboard avoidance
- [ ] Add haptic on create
- [ ] Test on both platforms

---

## 4.4 Task Detail Screen

### 4.4.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│  ← Back                Task               [Edit] [•••]     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │                                                    │     │
│   │  🔴  Call mom about weekend plans                 │     │
│   │      ─────────────────────────────                │     │
│   │      High Priority                                │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Status                                                    │
│   ┌───────────────────────────────────────────────────┐     │
│   │  [To Do]  [In Progress]  [Completed]              │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Due Date                                                  │
│   ┌───────────────────────────────────────────────────┐     │
│   │  📅  Today, December 1 at 3:00 PM                 │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Description                                               │
│   ┌───────────────────────────────────────────────────┐     │
│   │  Need to discuss the holiday plans for next       │     │
│   │  week. Ask about gift ideas for dad.              │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   Created                                                   │
│   ┌───────────────────────────────────────────────────┐     │
│   │  November 28, 2025 at 10:30 AM                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │           ✓  Mark as Complete                     │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │              🗑  Delete Task                       │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### Implementation Checklist - Task Detail
- [ ] Create TaskDetailScreen
- [ ] Build task header with priority
- [ ] Implement status selector
- [ ] Create due date display
- [ ] Add description section
- [ ] Implement complete action
- [ ] Add delete with confirmation
- [ ] Build edit modal
- [ ] Add context menu (•••)

---

## 4.5 Daily Planner Screen (AI)

### 4.5.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│   ← Back                Today                    [⟳ Regen] │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  [◀ Prev]    December 1, 2025    [Next ▶]        │     │
│   │              ───────────────                      │     │
│   │              Sunday · Today                       │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   ┌───────────────────────────────────────────────────┐     │
│   │  ✨ AI-Optimized Schedule                         │     │
│   ├───────────────────────────────────────────────────┤     │
│   │                                                    │     │
│   │  09:00 ────────────────────────────────────────   │     │
│   │  │  🟦  Deep Work: Quarterly Report               │     │
│   │  │      90 minutes · High focus                   │     │
│   │  10:30 ────────────────────────────────────────   │     │
│   │  │  ☕  Break                                      │     │
│   │  │      15 minutes                                │     │
│   │  10:45 ────────────────────────────────────────   │     │
│   │  │  📅  Team Standup                              │     │
│   │  │      Meeting · 30 minutes                      │     │
│   │  11:15 ────────────────────────────────────────   │     │
│   │  │  📧  Email & Messages                          │     │
│   │  │      30 minutes · Low focus                    │     │
│   │  11:45 ────────────────────────────────────────   │     │
│   │  │  🍽  Lunch Break                               │     │
│   │  │      60 minutes                                │     │
│   │  12:45 ────────────────────────────────────────   │     │
│   │  │  🟨  Call Mom                                  │     │
│   │  │      15 minutes · Scheduled 3pm               │     │
│   │  ...                                              │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│   Unscheduled Tasks                           [+ Add Task] │
│   ┌───────────────────────────────────────────────────┐     │
│   │  (Drag tasks to schedule them)                    │     │
│   │  ○  Buy groceries                                 │     │
│   │  ○  Review PRs                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### 4.5.2 Time Block Types

| Type | Icon | Color | Description |
|------|------|-------|-------------|
| Deep Work | 🟦 | Blue | High-focus task blocks |
| Meeting | 📅 | Purple | Calendar meetings |
| Task | 🟨 | Amber | Scheduled tasks |
| Break | ☕ | Gray | Rest periods |
| Lunch | 🍽 | Green | Meal breaks |
| Email | 📧 | Teal | Low-focus admin |

### Implementation Checklist - Daily Planner
- [ ] Create DailyPlannerScreen
- [ ] Build DateNavigator (swipe/buttons)
- [ ] Create TimeBlockCard
- [ ] Implement timeline view
- [ ] Build unscheduled tasks list
- [ ] Add regenerate functionality
- [ ] Implement drag-to-schedule (optional)
- [ ] Add AI loading state
- [ ] Connect to AI API

---

## 4.6 Journal Screens

### 4.6.1 Journal List Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│  ← Back                Journal                    [+ New]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   December 2025                                             │
│   ┌───────────────────────────────────────────────────┐     │
│   │  Sun 1  ·  🙂                                     │     │
│   │  ─────────────────────────────────────────────    │     │
│   │  Had a great start to the month. Finished the    │     │
│   │  quarterly report and got positive feedback...    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   November 2025                                             │
│   ┌───────────────────────────────────────────────────┐     │
│   │  Sat 30  ·  😊                                    │     │
│   │  ─────────────────────────────────────────────    │     │
│   │  Weekend project went well! Finally deployed...   │     │
│   └───────────────────────────────────────────────────┘     │
│   ┌───────────────────────────────────────────────────┐     │
│   │  Fri 29  ·  😐                                    │     │
│   │  ─────────────────────────────────────────────    │     │
│   │  Regular day at work. Nothing special but...      │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### 4.6.2 Journal Entry Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│  ✕ Cancel           New Entry              [Save ✓]        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   How are you feeling?                                      │
│   ┌───────────────────────────────────────────────────┐     │
│   │                                                    │     │
│   │     😢      😕      😐      🙂      😊            │     │
│   │                            ▲                       │     │
│   │                         selected                   │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  💡  "What made you smile today?"                 │     │
│   │                              [New prompt 🔄]       │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │                                                    │     │
│   │  Today was really productive. I managed to        │     │
│   │  finish the quarterly report ahead of schedule    │     │
│   │  and got some great feedback from the team.       │     │
│   │                                                    │     │
│   │  The highlight was the design review meeting      │     │
│   │  where we finalized the new mobile app layouts.   │     │
│   │  Everyone seemed excited about the direction.     │     │
│   │                                                    │     │
│   │  |                                                │     │
│   │                                                    │     │
│   │                                                    │     │
│   │                                                    │     │
│   │                                                    │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Implementation Checklist - Journal
- [ ] Create JournalListScreen
- [ ] Build JournalCard component
- [ ] Group entries by month
- [ ] Create JournalEntryScreen
- [ ] Implement MoodSelector
- [ ] Build WritingPromptCard
- [ ] Create auto-growing text input
- [ ] Add auto-save functionality
- [ ] Connect to API

---

## 4.7 More Menu Screen

### 4.7.1 Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░ STATUS BAR ░░░░░░░░░░░░░░░░                │
├─────────────────────────────────────────────────────────────┤
│                         More                                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  📅  Calendar                                  →  │     │
│   ├───────────────────────────────────────────────────┤     │
│   │  📖  Journal                                   →  │     │
│   ├───────────────────────────────────────────────────┤     │
│   │  📊  Insights                              ✨  →  │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  ⚙️  Settings                                  →  │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │  Google Account                                   │     │
│   │  ─────────────────────────────────────────────    │     │
│   │  🔗  Connected: alex@gmail.com                    │     │
│   │      Last sync: 2 minutes ago                     │     │
│   │                                [Sync Now ⟳]       │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│                                                              │
│   ┌───────────────────────────────────────────────────┐     │
│   │              AI Task Manager v1.0.0               │     │
│   │              Made with ❤️ and ✨                  │     │
│   └───────────────────────────────────────────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  [🏠 Home]   [☐ Tasks]   [✨ Today]   [≡ More]             │
└─────────────────────────────────────────────────────────────┘
```

### Implementation Checklist - More Menu
- [ ] Create MoreMenuScreen
- [ ] Build MenuListItem component
- [ ] Add Google account status card
- [ ] Implement sync button
- [ ] Create app version footer

---

# Section 5: Component Library

## 5.1 Button Components

### 5.1.1 PrimaryButton

```typescript
interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

// Specifications
const PrimaryButtonSpec = {
  height: 48,
  minWidth: 120,
  paddingHorizontal: 24,
  borderRadius: 12,
  backgroundColor: colors.primary, // #3D9970
  textColor: colors.primaryForeground, // #FFFFFF
  fontSize: 16,
  fontWeight: '600',

  // States
  pressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: darken(colors.primary, 0.1),
  },
  disabled: {
    opacity: 0.5,
  },
  loading: {
    // Replace text with ActivityIndicator
  },
};
```

### 5.1.2 SecondaryButton

```typescript
const SecondaryButtonSpec = {
  height: 48,
  borderRadius: 12,
  borderWidth: 1.5,
  borderColor: colors.primary,
  backgroundColor: 'transparent',
  textColor: colors.primary,

  pressed: {
    backgroundColor: colors.primary + '10', // 10% opacity
  },
};
```

### 5.1.3 GhostButton

```typescript
const GhostButtonSpec = {
  height: 44,
  paddingHorizontal: 16,
  borderRadius: 8,
  backgroundColor: 'transparent',
  textColor: colors.primary,

  pressed: {
    backgroundColor: colors.muted,
  },
};
```

### 5.1.4 IconButton

```typescript
const IconButtonSpec = {
  size: 44, // Touch target minimum
  iconSize: 24,
  borderRadius: 22, // Half of size
  backgroundColor: 'transparent',
  iconColor: colors.foreground,

  pressed: {
    backgroundColor: colors.muted,
  },
};
```

### 5.1.5 AIButton (Purple Accent)

```typescript
const AIButtonSpec = {
  height: 48,
  borderRadius: 12,
  backgroundColor: colors.accent, // #9B59B6
  textColor: colors.accentForeground,

  // Gradient option
  gradient: {
    colors: ['#9B59B6', '#667eea'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
  },
};
```

### 5.1.6 FloatingActionButton (FAB)

```typescript
const FABSpec = {
  size: 56,
  iconSize: 24,
  borderRadius: 28,
  backgroundColor: colors.primary,
  iconColor: colors.primaryForeground,

  // Position
  position: 'absolute',
  bottom: 24, // Above tab bar
  right: 24,

  // Shadow
  ...Platform.select({
    ios: shadows.xl,
    android: { elevation: 8 },
  }),

  // Animation
  pressed: {
    transform: [{ scale: 0.95 }],
  },
};
```

### Implementation Checklist - Buttons
- [ ] Create Button base component
- [ ] Implement PrimaryButton
- [ ] Implement SecondaryButton
- [ ] Implement GhostButton
- [ ] Implement IconButton
- [ ] Implement AIButton with gradient
- [ ] Implement FloatingActionButton
- [ ] Add haptic feedback to all buttons
- [ ] Test touch targets (44x44 minimum)

---

## 5.2 Card Components

### 5.2.1 BaseCard

```typescript
const BaseCardSpec = {
  borderRadius: 12,
  backgroundColor: colors.card,
  padding: 16,

  ...Platform.select({
    ios: shadows.md,
    android: { elevation: 2 },
  }),
};
```

### 5.2.2 AICard (Gradient Border)

```typescript
const AICardSpec = {
  borderRadius: 12,
  backgroundColor: colors.card,
  padding: 16,

  // Gradient border effect
  borderWrapper: {
    padding: 2, // Border width
    borderRadius: 14,
    overflow: 'hidden',
    gradient: {
      colors: [colors.accent, '#667eea', colors.primary],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },

  // AI badge
  badge: {
    position: 'absolute',
    top: -8,
    right: 12,
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    text: '✨ AI',
    fontSize: 11,
    fontWeight: '600',
    color: colors.accentForeground,
  },
};
```

### 5.2.3 TaskCard

```typescript
const TaskCardSpec = {
  height: 56,
  paddingHorizontal: 16,
  paddingVertical: 12,
  backgroundColor: colors.card,
  borderBottomWidth: 1,
  borderBottomColor: colors.border,

  // Priority indicator
  priorityIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    marginRight: 12,
  },

  // Swipeable
  swipeRightColor: colors.priorityLow, // Green - complete
  swipeLeftColor: colors.destructive,  // Red - delete
};
```

### Implementation Checklist - Cards
- [ ] Create BaseCard component
- [ ] Implement AICard with gradient border
- [ ] Create TaskCard (swipeable)
- [ ] Create MeetingCard
- [ ] Create JournalCard
- [ ] Create StatCard

---

## 5.3 Input Components

### 5.3.1 TextInput

```typescript
const TextInputSpec = {
  height: 48,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: colors.background,
  paddingHorizontal: 16,
  fontSize: 16,
  color: colors.foreground,
  placeholderTextColor: colors.mutedForeground,

  // States
  focused: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  error: {
    borderColor: colors.destructive,
  },
};
```

### 5.3.2 SearchInput

```typescript
const SearchInputSpec = {
  height: 44,
  borderRadius: 10,
  backgroundColor: colors.muted,
  paddingLeft: 40, // Space for icon
  paddingRight: 40, // Space for clear button

  // Icon
  searchIcon: {
    position: 'absolute',
    left: 12,
    size: 20,
    color: colors.mutedForeground,
  },

  // Clear button
  clearButton: {
    position: 'absolute',
    right: 12,
    size: 20,
  },
};
```

### 5.3.3 MoodSelector

```typescript
const MoodSelectorSpec = {
  emojis: ['😢', '😕', '😐', '🙂', '😊'],
  values: ['very_sad', 'sad', 'neutral', 'happy', 'very_happy'],

  item: {
    size: 48,
    fontSize: 32,
    opacity: {
      unselected: 0.4,
      selected: 1,
    },
    transform: {
      unselected: [{ scale: 1 }],
      selected: [{ scale: 1.2 }],
    },
  },

  // Animation
  selectionAnimation: {
    duration: 200,
    easing: 'ease-out',
  },
};
```

### Implementation Checklist - Inputs
- [ ] Create TextInput component
- [ ] Add label and error states
- [ ] Create SearchInput with icon
- [ ] Create TextArea (auto-growing)
- [ ] Create MoodSelector
- [ ] Create DateTimePicker wrapper
- [ ] Create Select (bottom sheet)

---

## 5.4 Feedback Components

### 5.4.1 Toast

```typescript
const ToastSpec = {
  // Container
  position: 'bottom',
  offsetBottom: 100, // Above tab bar
  marginHorizontal: 16,
  padding: 16,
  borderRadius: 12,

  // Variants
  success: {
    backgroundColor: colors.priorityLow,
    icon: 'check-circle',
  },
  error: {
    backgroundColor: colors.destructive,
    icon: 'x-circle',
  },
  info: {
    backgroundColor: colors.primary,
    icon: 'info',
  },
  undo: {
    backgroundColor: colors.foreground,
    textColor: colors.background,
    action: {
      text: 'Undo',
      color: colors.accent,
    },
  },

  // Animation
  enter: 'slide-up',
  exit: 'fade-out',
  duration: 3000, // Auto-dismiss
};
```

### 5.4.2 LoadingSkeleton

```typescript
const SkeletonSpec = {
  backgroundColor: colors.muted,
  shimmerColor: colors.background,

  // Animation
  animation: {
    type: 'shimmer',
    duration: 1500,
    loop: true,
  },

  // Presets
  text: {
    height: 16,
    borderRadius: 4,
  },
  title: {
    height: 24,
    width: '60%',
    borderRadius: 4,
  },
  avatar: {
    size: 40,
    borderRadius: 20,
  },
  card: {
    height: 120,
    borderRadius: 12,
  },
};
```

### 5.4.3 EmptyState

```typescript
const EmptyStateSpec = {
  illustration: {
    size: 120,
    marginBottom: 24,
  },
  title: {
    ...typography.title3,
    color: colors.foreground,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    ...typography.body,
    color: colors.mutedForeground,
    marginBottom: 24,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  action: {
    // PrimaryButton
  },
};
```

### Implementation Checklist - Feedback
- [ ] Create Toast component
- [ ] Implement toast queue/provider
- [ ] Create LoadingSkeleton
- [ ] Create skeleton presets
- [ ] Build EmptyState component
- [ ] Create PullToRefresh wrapper

---

## 5.5 Navigation Components

### 5.5.1 BottomSheet

```typescript
const BottomSheetSpec = {
  // Container
  backgroundColor: colors.card,
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,

  // Handle
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.muted,
    borderRadius: 2,
    marginTop: 8,
    alignSelf: 'center',
  },

  // Backdrop
  backdropColor: 'rgba(0, 0, 0, 0.5)',
  backdropOpacity: {
    closed: 0,
    open: 1,
  },

  // Snap points
  snapPoints: ['25%', '50%', '90%'],

  // Gestures
  enablePanDownToClose: true,
  enableOverDrag: true,
};
```

### 5.5.2 ScreenHeader

```typescript
const ScreenHeaderSpec = {
  height: 44,
  paddingHorizontal: 16,
  backgroundColor: colors.background,
  borderBottomWidth: 1,
  borderBottomColor: colors.border,

  // Title
  title: {
    ...typography.headline,
    color: colors.foreground,
    textAlign: 'center',
  },

  // Back button
  backButton: {
    size: 44,
    iconSize: 24,
    iconColor: colors.primary,
  },

  // Actions
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
};
```

### Implementation Checklist - Navigation
- [ ] Create BottomSheet component
- [ ] Implement snap points
- [ ] Add drag-to-dismiss
- [ ] Create ScreenHeader
- [ ] Create Modal wrapper
- [ ] Build context menu (long press)

---

## 5.6 Component Summary Table

| Category | Component | Status | Priority |
|----------|-----------|--------|----------|
| **Buttons** | PrimaryButton | [ ] | P0 |
| | SecondaryButton | [ ] | P0 |
| | GhostButton | [ ] | P1 |
| | IconButton | [ ] | P0 |
| | AIButton | [ ] | P1 |
| | FAB | [ ] | P0 |
| **Cards** | BaseCard | [ ] | P0 |
| | AICard | [ ] | P1 |
| | TaskCard | [ ] | P0 |
| | MeetingCard | [ ] | P1 |
| | JournalCard | [ ] | P1 |
| | StatCard | [ ] | P1 |
| **Inputs** | TextInput | [ ] | P0 |
| | SearchInput | [ ] | P0 |
| | TextArea | [ ] | P1 |
| | MoodSelector | [ ] | P2 |
| | DateTimePicker | [ ] | P1 |
| | Select | [ ] | P1 |
| **Feedback** | Toast | [ ] | P0 |
| | LoadingSkeleton | [ ] | P0 |
| | EmptyState | [ ] | P1 |
| | PullToRefresh | [ ] | P0 |
| **Navigation** | BottomSheet | [ ] | P0 |
| | ScreenHeader | [ ] | P0 |
| | Modal | [ ] | P1 |
| | TabBar | [ ] | P0 |

**Priority Legend:**
- P0 = Required for Phase 1 (Foundation)
- P1 = Required for Phase 2 (Core Features)
- P2 = Required for Phase 3+

---

## End of Part 1

Continue to **Part 2** for:
- Section 6: Animation & Micro-interactions
- Section 7: Offline Architecture
- Section 8: Platform Considerations
- Section 9: Implementation Phases
- Section 10: Testing Strategy
