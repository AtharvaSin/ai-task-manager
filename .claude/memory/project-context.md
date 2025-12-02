# Project Context

## Overview
**Project:** LLM-Enabled Task Manager
**Description:** AI-powered productivity application with task management, calendar integration, journaling, and intelligent coaching

## Tech Stack
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend:** FastAPI + Python 3.11 + SQLAlchemy 2.0
- **Database:** PostgreSQL 15
- **Cache/Queue:** Redis 7 (Celery deferred - using on-demand processing)
- **AI:** Multi-provider (OpenAI GPT-4o primary, Gemini, Claude supported)
- **Deployment:** Azure App Service + Azure DevOps CI/CD (planned)

## Current Phase
**Phase:** v0.6.0 In Progress - Project Intelligence Feature
**Sprint:** Project Hub Development (In Progress)
**Previous Phase:** v0.5.0 Mobile App Development - Phase 2 Complete

## Completed Milestones

### v0.1.0 - Foundation ✅
- [x] Project directory structure
- [x] Docker Compose development environment
- [x] FastAPI backend with SQLAlchemy
- [x] React frontend with TypeScript
- [x] Task, Meeting, Journal CRUD operations
- [x] Database models and Alembic migrations

### v0.2.0 - AI Intelligence Layer ✅
- [x] Multi-provider AI architecture (OpenAI, Gemini, Claude)
- [x] Smart task creation from natural language
- [x] Journal insights and analysis
- [x] Daily planning assistant
- [x] Weekly summary generation
- [x] Mood trend visualization
- [x] AI status dashboard integration

## Completed (v0.3.0 - Google Integration)
- [x] Google OAuth2 authentication flow
- [x] Google Calendar API client
- [x] Google Tasks API client
- [x] Bidirectional sync engine
- [x] Conflict resolution strategy
- [x] Database models for sync state
- [x] API endpoints for auth and sync
- [x] Frontend Google connection UI
- [x] Frontend sync status components
- [x] Settings page with sync configuration

## Completed (v0.3.5 - Modal UX Improvements)
- [x] Command Palette (Cmd+K/Ctrl+K) with cmdk
- [x] Global keyboard shortcuts system
- [x] Toast notifications with Sonner
- [x] React Hook Form + Zod validation
- [x] Quick date picker with natural language
- [x] Draft preservation (localStorage auto-save)
- [x] Smart defaults (tasks: today/medium, meetings: next hour/30min)
- [x] Progressive disclosure in forms
- [x] AI preview mode in command palette
- [x] Modal state management with Zustand
- [x] Keyboard shortcuts documentation

## Current Phase (v0.4.0 - User Authentication & Security)
### In Progress
- [x] User model and database schema
- [x] Password hashing with bcrypt
- [x] JWT token generation (access + refresh tokens)
- [x] Authentication endpoints (register, login, refresh, me)
- [x] Login and Register pages (frontend)
- [x] AuthContext and protected routes
- [x] Token storage and management
- [ ] User-scoped data migration
- [ ] Protected API endpoints
- [ ] Token refresh flow integration

### Pending
- [ ] Azure App Service deployment
- [ ] Azure PostgreSQL managed database
- [ ] Rate limiting on API endpoints
- [ ] Security hardening (XSS, CORS)
- [ ] Health check endpoints
- [ ] Structured logging

## Mobile App (v0.5.0) - IN PROGRESS

### Phase 1: Foundation & Setup ✅
- [x] Expo project initialization with TypeScript
- [x] Core dependencies installed (expo-router, reanimated, gesture-handler, tanstack-query, zustand)
- [x] Folder structure following blueprint
- [x] Theme system (colors, typography, spacing, shadows)
- [x] ThemeProvider with light/dark mode support
- [x] Navigation structure (Auth stack, Tab navigator)
- [x] Base UI components (Button, Card, TextInput, IconButton, FAB)
- [x] Dashboard screen with mock data
- [x] Task list screen with filtering
- [x] Today (AI Planner) screen
- [x] More menu screen
- [x] Auth screens (Welcome, Login, Register)
- [x] AuthContext with token management
- [x] API client with Axios + interceptors
- [x] React Query hooks for tasks

### Phase 2: Core Task Management ✅
- [x] Dashboard connected to real API endpoints
- [x] Swipeable task list with gestures (delete/edit)
- [x] Tasks screen with real API data
- [x] Quick Add task bottom sheet with form validation
- [x] Task Detail screen with inline editing
- [x] Meeting Detail screen with editing
- [x] Toast notifications for all actions
- [x] Authentication connected to backend

### Phase 3: Pending
- [ ] Meetings screen with calendar view
- [ ] Journal entries screen
- [ ] Settings screen with profile management
- [ ] Offline support with sync queue
- [ ] Push notifications
- [ ] Widget support (iOS/Android)

## Current Feature Development (v0.6.0 - Project Intelligence)

### Project Hub - IN PROGRESS
**Purpose:** Help users work on projects/ideas through AI-powered understanding, roadmap generation, and task scheduling

### Phase 1: Core Models & API ✅
- [x] Project model (name, description, goals, status, AI context)
- [x] ProjectChatMessage model (AI chat history)
- [x] ProjectRoadmap model (phases, milestones, risks)
- [x] Database migrations for project tables
- [x] Project CRUD API endpoints (`/api/v1/projects`)
- [x] Project chat API endpoint (`/api/v1/projects/{id}/chat`)
- [x] Research report generation (`/api/v1/projects/{id}/research`)
- [x] Roadmap generation and management (`/api/v1/projects/{id}/roadmap`)
- [x] Task suggestions from roadmap (`/api/v1/projects/{id}/suggest-tasks`)

### Phase 2: Frontend Integration - Pending
- [ ] Project list page (`/app/projects`)
- [ ] Project detail page (`/app/projects/{id}`)
- [ ] AI chat interface for project understanding
- [ ] Research report display
- [ ] Visual timeline for roadmap phases
- [ ] Task scheduling from roadmap
- [ ] Meeting scheduling from roadmap
- [ ] Project state management (React Query + Zustand)

### Phase 3: Enhanced Features - Pending
- [ ] Multi-project dashboard
- [ ] Project templates (e.g., "Product Launch", "Research Paper")
- [ ] Collaborative project sharing
- [ ] Progress tracking and milestones
- [ ] Document attachment and knowledge base
- [ ] Gantt chart visualization

### Mobile Tech Stack
- **Framework:** React Native + Expo SDK 54+
- **Navigation:** Expo Router (file-based)
- **State (Server):** TanStack Query (React Query) 5.x
- **State (Client):** Zustand 5.x
- **Animations:** React Native Reanimated 4.x
- **Gestures:** React Native Gesture Handler 2.x
- **Forms:** React Hook Form + Zod
- **HTTP Client:** Axios 1.x
- **Icons:** Lucide React Native
- **Bottom Sheet:** @gorhom/bottom-sheet
- **Toast:** react-native-toast-message

### Mobile Files Implemented (Phase 1 & 2)

#### Navigation & Screens
- `mobile/app/_layout.tsx` - Root layout with providers + Toast
- `mobile/app/(tabs)/_layout.tsx` - Tab navigator
- `mobile/app/(tabs)/index.tsx` - Dashboard (API connected)
- `mobile/app/(tabs)/tasks.tsx` - Task list (swipeable, Quick Add)
- `mobile/app/(tabs)/today.tsx` - Daily planner screen
- `mobile/app/(tabs)/more.tsx` - More menu screen
- `mobile/app/(auth)/_layout.tsx` - Auth stack
- `mobile/app/(auth)/welcome.tsx` - Welcome screen
- `mobile/app/(auth)/login.tsx` - Login form
- `mobile/app/(auth)/register.tsx` - Register form
- `mobile/app/task/[id].tsx` - Task detail screen
- `mobile/app/meeting/[id].tsx` - Meeting detail screen

#### Theme System
- `mobile/src/theme/colors.ts` - Light/dark color palettes
- `mobile/src/theme/typography.ts` - Type scale
- `mobile/src/theme/spacing.ts` - 8-point grid
- `mobile/src/theme/shadows.ts` - Platform shadows
- `mobile/src/theme/ThemeContext.tsx` - Theme provider
- `mobile/src/theme/index.ts` - Theme exports

#### UI Components
- `mobile/src/components/ui/PrimaryButton.tsx`
- `mobile/src/components/ui/SecondaryButton.tsx`
- `mobile/src/components/ui/IconButton.tsx`
- `mobile/src/components/ui/FAB.tsx`
- `mobile/src/components/ui/Card.tsx`
- `mobile/src/components/ui/TextInput.tsx`
- `mobile/src/components/ui/SearchInput.tsx`
- `mobile/src/components/ui/FilterChips.tsx`
- `mobile/src/components/ui/ScreenHeader.tsx`
- `mobile/src/components/ui/EmptyState.tsx`
- `mobile/src/components/ui/ToastConfig.tsx`
- `mobile/src/components/ui/index.ts`

#### Dashboard Components
- `mobile/src/components/dashboard/GreetingHeader.tsx`
- `mobile/src/components/dashboard/AIBriefingCard.tsx`
- `mobile/src/components/dashboard/QuickStatsRow.tsx`
- `mobile/src/components/dashboard/TaskPreviewList.tsx`
- `mobile/src/components/dashboard/MeetingPreviewList.tsx`

#### Task Components
- `mobile/src/components/tasks/TaskListItem.tsx`
- `mobile/src/components/tasks/SwipeableTaskItem.tsx`
- `mobile/src/components/tasks/QuickAddSheet.tsx`

#### Planner Components
- `mobile/src/components/planner/TimeBlockCard.tsx`

#### Services
- `mobile/src/services/api.ts` - Axios with interceptors
- `mobile/src/services/authService.ts` - Auth API
- `mobile/src/services/taskService.ts` - Task CRUD
- `mobile/src/services/meetingService.ts` - Meeting CRUD
- `mobile/src/services/dashboardService.ts` - Dashboard data
- `mobile/src/services/index.ts` - Service exports

#### Hooks
- `mobile/src/hooks/useTasks.ts` - Task React Query hooks
- `mobile/src/hooks/useMeetings.ts` - Meeting React Query hooks
- `mobile/src/hooks/useDashboard.ts` - Dashboard hooks
- `mobile/src/hooks/useToast.ts` - Toast utilities
- `mobile/src/hooks/index.ts` - Hook exports

#### Context
- `mobile/src/contexts/AuthContext.tsx` - Auth provider with toast

## Agents Active
- orchestrator-agent: Phase coordination
- backend-agent: v0.6.0 Project Intelligence API (active)
- frontend-agent: v0.6.0 Project Hub UI (pending)
- mobile-agent: v0.5.0 mobile development (Phase 2 complete, paused)
- devops-agent: Next up for deployment

## Important Notes
- **Project Intelligence Feature:** New feature to help users work on projects/ideas with AI-powered understanding and roadmaps
- **Backend Phase 1 Complete:** Project models, chat, research, and roadmap APIs implemented
- **Frontend Phase 2 Pending:** Project Hub UI needs to be built
- **Mobile Phase 2 Complete:** Core task management implemented with gestures, API, and toast notifications
- **Authentication integrated:** Mobile auth connected to backend with toast feedback
- **JWT tokens:** Access tokens (30 min) + Refresh tokens (7 days)
- **Password security:** bcrypt hashing with salt rounds
- **Protected routes:** All data access will be user-scoped after migration
- **State tokens in memory:** Should use Redis in production
- **Google Cloud setup required:** Need to create project, enable APIs, configure OAuth consent

## Last Updated
**Timestamp:** 2025-12-02
**By:** docs-agent
**Action:** Updated documentation for v0.6.0 Project Intelligence feature - added Project Hub with AI chat, research reports, and roadmap generation capabilities
