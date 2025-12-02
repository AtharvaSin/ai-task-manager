# AI Task Manager - Mobile Implementation Blueprint

## Part 2: Animations, Offline, Platform & Implementation

**Document Version:** 1.0
**Last Updated:** December 1, 2025
**Status:** Implementation Ready

---

## Table of Contents - Part 2

6. [Animation & Micro-interactions](#section-6-animation--micro-interactions)
7. [Offline Architecture](#section-7-offline-architecture)
8. [Platform Considerations](#section-8-platform-considerations)
9. [Implementation Phases](#section-9-implementation-phases)
10. [Testing Strategy](#section-10-testing-strategy)

---

# Section 6: Animation & Micro-interactions

## 6.1 Animation Philosophy (Things 3 Inspired)

### Design Principles

| Principle | Description | Implementation |
|-----------|-------------|----------------|
| **Purposeful** | Every animation serves a function | No decoration-only motion |
| **Quick** | Animations feel snappy, not slow | 150-300ms typical duration |
| **Subtle** | Enhance, don't distract | Small scale changes, soft easing |
| **Delightful** | Moments of joy on completion | Confetti, check marks, haptics |
| **Accessible** | Respect reduce motion preferences | Instant transitions as fallback |

---

## 6.2 Screen Transitions

### 6.2.1 Navigation Transitions

```
┌─────────────────────────────────────────────────────────────┐
│                NAVIGATION TRANSITIONS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Push (Navigate Forward)                                    │
│  ─────────────────────────────────────────────────────────  │
│  Type: Slide from right                                     │
│  Duration: 300ms                                            │
│  Easing: cubic-bezier(0.2, 0.0, 0.0, 1.0)                  │
│  Previous screen: Slight scale down (0.95) + fade          │
│                                                              │
│  Pop (Navigate Back)                                        │
│  ─────────────────────────────────────────────────────────  │
│  Type: Slide to right                                       │
│  Duration: 250ms (slightly faster)                         │
│  Easing: cubic-bezier(0.4, 0.0, 1.0, 1.0)                  │
│                                                              │
│  Modal Present                                              │
│  ─────────────────────────────────────────────────────────  │
│  Type: Slide from bottom                                    │
│  Duration: 350ms                                            │
│  Easing: cubic-bezier(0.0, 0.0, 0.2, 1.0)                  │
│  Backdrop: Fade in to 50% black                            │
│                                                              │
│  Modal Dismiss                                              │
│  ─────────────────────────────────────────────────────────  │
│  Type: Slide to bottom                                      │
│  Duration: 250ms                                            │
│  Easing: cubic-bezier(0.4, 0.0, 1.0, 1.0)                  │
│                                                              │
│  Tab Switch                                                 │
│  ─────────────────────────────────────────────────────────  │
│  Type: Cross-fade                                           │
│  Duration: 200ms                                            │
│  Easing: ease-in-out                                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 6.2.2 React Navigation Config

```typescript
// navigation/config.ts
import { TransitionPresets } from '@react-navigation/stack';

export const screenOptions = {
  ...TransitionPresets.SlideFromRightIOS,
  gestureEnabled: true,
  gestureDirection: 'horizontal',
  cardStyleInterpolator: ({ current, next, layouts }) => ({
    cardStyle: {
      transform: [
        {
          translateX: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.width, 0],
          }),
        },
        {
          scale: next
            ? next.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.95],
              })
            : 1,
        },
      ],
      opacity: next
        ? next.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0.5],
          })
        : 1,
    },
  }),
};

export const modalOptions = {
  presentation: 'modal',
  gestureEnabled: true,
  gestureDirection: 'vertical',
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: {
      transform: [
        {
          translateY: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [600, 0],
          }),
        },
      ],
    },
    overlayStyle: {
      opacity: current.progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.5],
      }),
    },
  }),
};
```

---

## 6.3 Component Animations

### 6.3.1 Task Completion Animation

```
┌─────────────────────────────────────────────────────────────┐
│              TASK COMPLETION ANIMATION                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Timeline: 0ms → 400ms                                      │
│                                                              │
│  0ms    ─────────────────────────────────────────────────   │
│  │ User taps checkbox or completes swipe                    │
│  │ Haptic: notificationSuccess                              │
│  │                                                          │
│  50ms   ─────────────────────────────────────────────────   │
│  │ Checkbox fills with green (spring animation)            │
│  │ Scale: 1.0 → 1.2 → 1.0                                  │
│  │                                                          │
│  100ms  ─────────────────────────────────────────────────   │
│  │ Checkmark draws (stroke animation)                       │
│  │ Path animation from 0% to 100%                          │
│  │                                                          │
│  200ms  ─────────────────────────────────────────────────   │
│  │ Task text gets strikethrough                            │
│  │ Text color fades to muted                               │
│  │                                                          │
│  300ms  ─────────────────────────────────────────────────   │
│  │ (Optional) Mini confetti burst                          │
│  │ 5-8 small particles                                     │
│  │                                                          │
│  400ms  ─────────────────────────────────────────────────   │
│  │ Row slides up and out (if removing from list)           │
│  │ Height animates to 0                                    │
│  │                                                          │
└─────────────────────────────────────────────────────────────┘
```

### 6.3.2 Reanimated Implementation

```typescript
// animations/taskCompletion.ts
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

export const useTaskCompletion = (onComplete: () => void) => {
  const checkScale = useSharedValue(1);
  const checkOpacity = useSharedValue(0);
  const checkStroke = useSharedValue(0);
  const textOpacity = useSharedValue(1);
  const rowHeight = useSharedValue(56);

  const triggerCompletion = () => {
    // Haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Checkbox scale bounce
    checkScale.value = withSequence(
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    // Fill checkbox
    checkOpacity.value = withTiming(1, { duration: 100 });

    // Draw checkmark
    checkStroke.value = withDelay(50, withTiming(1, { duration: 150 }));

    // Fade text
    textOpacity.value = withDelay(100, withTiming(0.5, { duration: 200 }));

    // Collapse row
    rowHeight.value = withDelay(
      300,
      withTiming(0, { duration: 200 }, () => {
        runOnJS(onComplete)();
      })
    );
  };

  const checkboxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const checkmarkStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    strokeDashoffset: 24 * (1 - checkStroke.value),
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  const rowStyle = useAnimatedStyle(() => ({
    height: rowHeight.value,
    opacity: rowHeight.value / 56,
  }));

  return {
    triggerCompletion,
    checkboxStyle,
    checkmarkStyle,
    textStyle,
    rowStyle,
  };
};
```

### 6.3.3 Button Press Animation

```typescript
// animations/buttonPress.ts
const useButtonAnimation = () => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const onPressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 400 });
    opacity.value = withTiming(0.9, { duration: 50 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    opacity.value = withTiming(1, { duration: 100 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return { onPressIn, onPressOut, animatedStyle };
};
```

### 6.3.4 FAB Animation

```typescript
// animations/fab.ts
const useFABAnimation = (isOpen: boolean) => {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    rotation.value = withSpring(isOpen ? 45 : 0, { damping: 12 });
  }, [isOpen]);

  const onPressIn = () => {
    scale.value = withSpring(0.9, { damping: 10 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 10 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  return { onPressIn, onPressOut, animatedStyle };
};
```

---

## 6.4 Loading Animations

### 6.4.1 Skeleton Shimmer

```typescript
// animations/skeleton.ts
const useSkeletonAnimation = () => {
  const translateX = useSharedValue(-300);

  useEffect(() => {
    translateX.value = withRepeat(
      withTiming(300, { duration: 1500, easing: Easing.linear }),
      -1, // Infinite
      false // No reverse
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return shimmerStyle;
};

// Usage in component
const Skeleton = ({ width, height, borderRadius = 4 }) => {
  const shimmerStyle = useSkeletonAnimation();

  return (
    <View
      style={[
        { width, height, borderRadius, backgroundColor: colors.muted, overflow: 'hidden' }
      ]}
    >
      <Animated.View
        style={[
          shimmerStyle,
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255,255,255,0.3)',
            width: 100,
          },
        ]}
      />
    </View>
  );
};
```

### 6.4.2 AI Thinking Animation

```typescript
// animations/aiThinking.ts
const useAIThinkingAnimation = () => {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);
  const sparkle = useSharedValue(1);

  useEffect(() => {
    // Staggered dot animation
    dot1.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(0, { duration: 300 })
      ),
      -1
    );
    dot2.value = withDelay(
      100,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 300 }),
          withTiming(0, { duration: 300 })
        ),
        -1
      )
    );
    dot3.value = withDelay(
      200,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 300 }),
          withTiming(0, { duration: 300 })
        ),
        -1
      )
    );

    // Sparkle pulse
    sparkle.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 500 }),
        withTiming(1, { duration: 500 })
      ),
      -1
    );
  }, []);

  return { dot1, dot2, dot3, sparkle };
};
```

---

## 6.5 Haptic Feedback Map

```
┌─────────────────────────────────────────────────────────────┐
│                    HAPTIC FEEDBACK MAP                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Action                      │  Haptic Type                 │
│  ─────────────────────────────────────────────────────────  │
│  Button tap                  │  impactLight                 │
│  Primary button tap          │  impactMedium                │
│  Tab bar selection           │  selectionChanged            │
│  Task completed              │  notificationSuccess         │
│  Task deleted                │  notificationWarning         │
│  Error occurred              │  notificationError           │
│  Swipe threshold reached     │  impactMedium                │
│  Pull-to-refresh release     │  impactMedium                │
│  Long press activated        │  impactHeavy                 │
│  Date picker scroll          │  selectionChanged            │
│  Switch toggled              │  impactLight                 │
│  AI response received        │  notificationSuccess         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Haptic Implementation

```typescript
// utils/haptics.ts
import * as Haptics from 'expo-haptics';

export const haptic = {
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  heavy: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  selection: () => Haptics.selectionAsync(),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};
```

---

## 6.6 Reduced Motion Support

```typescript
// hooks/useReducedMotion.ts
import { AccessibilityInfo } from 'react-native';
import { useEffect, useState } from 'react';

export const useReducedMotion = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const listener = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion
    );

    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);

    return () => listener.remove();
  }, []);

  return reducedMotion;
};

// Usage in animation
const duration = reducedMotion ? 0 : 300;
const animatedStyle = useAnimatedStyle(() => ({
  transform: reducedMotion
    ? []
    : [{ translateX: withTiming(translateX.value, { duration }) }],
}));
```

### Implementation Checklist - Animations
- [ ] Set up react-native-reanimated
- [ ] Implement navigation transitions
- [ ] Create task completion animation
- [ ] Build button press animations
- [ ] Create FAB animations
- [ ] Implement skeleton shimmer
- [ ] Create AI thinking animation
- [ ] Set up haptic feedback utilities
- [ ] Add reduced motion support
- [ ] Test animations on both platforms

---

# Section 7: Offline Architecture

## 7.1 Offline Strategy Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    OFFLINE ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Strategy: Cache-First with Background Sync                 │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                     UI LAYER                         │    │
│  │  Shows cached data immediately, updates on sync     │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                  REACT QUERY                         │    │
│  │  - Cached server state                              │    │
│  │  - Optimistic updates                               │    │
│  │  - Background refetch                               │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │               LOCAL STORAGE                          │    │
│  │  ┌─────────────┐  ┌─────────────────────────┐       │    │
│  │  │ AsyncStorage│  │     expo-sqlite          │       │    │
│  │  │ (settings)  │  │  (tasks, meetings, etc) │       │    │
│  │  └─────────────┘  └─────────────────────────┘       │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                  SYNC QUEUE                          │    │
│  │  Queues mutations when offline                      │    │
│  │  Executes when connection restored                  │    │
│  └─────────────────────────────────────────────────────┘    │
│                          │                                   │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                FASTAPI BACKEND                       │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 7.2 Local Database Schema

### 7.2.1 SQLite Schema

```sql
-- migrations/001_initial.sql

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo',
  priority TEXT DEFAULT 'medium',
  due_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- Sync metadata
  sync_status TEXT DEFAULT 'synced', -- synced, pending, conflict
  local_updated_at TEXT,
  server_updated_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_sync_status ON tasks(sync_status);

-- Meetings table
CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  datetime_start TEXT NOT NULL,
  datetime_end TEXT NOT NULL,
  location TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- Sync metadata
  sync_status TEXT DEFAULT 'synced',
  local_updated_at TEXT,
  server_updated_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX idx_meetings_datetime ON meetings(datetime_start);

-- Journals table
CREATE TABLE IF NOT EXISTS journals (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  mood TEXT,
  summary TEXT,
  sentiment TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- Sync metadata
  sync_status TEXT DEFAULT 'synced',
  local_updated_at TEXT,
  server_updated_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

-- Sync queue for offline mutations
CREATE TABLE IF NOT EXISTS sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL, -- task, meeting, journal
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL, -- create, update, delete
  payload TEXT NOT NULL, -- JSON stringified
  created_at TEXT NOT NULL,
  retry_count INTEGER DEFAULT 0,
  last_error TEXT
);

CREATE INDEX idx_sync_queue_created ON sync_queue(created_at);

-- Last sync timestamp
CREATE TABLE IF NOT EXISTS sync_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

---

## 7.3 Data Layer Implementation

### 7.3.1 Database Service

```typescript
// services/database.ts
import * as SQLite from 'expo-sqlite';

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync('taskmanager.db');
    await this.runMigrations();
  }

  private async runMigrations(): Promise<void> {
    // Run initial schema creation
    await this.db?.execAsync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'todo',
        priority TEXT DEFAULT 'medium',
        due_date TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'synced',
        local_updated_at TEXT,
        server_updated_at TEXT,
        is_deleted INTEGER DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
      CREATE INDEX IF NOT EXISTS idx_tasks_sync_status ON tasks(sync_status);
    `);
    // ... other tables
  }

  // Task operations
  async getTasks(): Promise<Task[]> {
    const result = await this.db?.getAllAsync<TaskRow>(
      'SELECT * FROM tasks WHERE is_deleted = 0 ORDER BY due_date ASC'
    );
    return result?.map(this.rowToTask) || [];
  }

  async getTask(id: string): Promise<Task | null> {
    const result = await this.db?.getFirstAsync<TaskRow>(
      'SELECT * FROM tasks WHERE id = ? AND is_deleted = 0',
      [id]
    );
    return result ? this.rowToTask(result) : null;
  }

  async saveTask(task: Task): Promise<void> {
    await this.db?.runAsync(
      `INSERT OR REPLACE INTO tasks
       (id, title, description, status, priority, due_date, created_at, updated_at, sync_status, local_updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.title,
        task.description,
        task.status,
        task.priority,
        task.dueDate?.toISOString(),
        task.createdAt.toISOString(),
        task.updatedAt.toISOString(),
        task.syncStatus || 'pending',
        new Date().toISOString(),
      ]
    );
  }

  async deleteTask(id: string): Promise<void> {
    // Soft delete for sync
    await this.db?.runAsync(
      'UPDATE tasks SET is_deleted = 1, sync_status = ?, local_updated_at = ? WHERE id = ?',
      ['pending', new Date().toISOString(), id]
    );
  }

  private rowToTask(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as TaskStatus,
      priority: row.priority as TaskPriority,
      dueDate: row.due_date ? new Date(row.due_date) : null,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      syncStatus: row.sync_status as SyncStatus,
    };
  }
}

export const database = new DatabaseService();
```

### 7.3.2 Sync Queue Service

```typescript
// services/syncQueue.ts
interface QueueItem {
  id: number;
  entityType: 'task' | 'meeting' | 'journal';
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  payload: string;
  createdAt: string;
  retryCount: number;
}

class SyncQueueService {
  async addToQueue(item: Omit<QueueItem, 'id' | 'createdAt' | 'retryCount'>): Promise<void> {
    await database.db?.runAsync(
      `INSERT INTO sync_queue (entity_type, entity_id, operation, payload, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [item.entityType, item.entityId, item.operation, item.payload, new Date().toISOString()]
    );
  }

  async getQueuedItems(): Promise<QueueItem[]> {
    return (
      (await database.db?.getAllAsync<QueueItem>(
        'SELECT * FROM sync_queue ORDER BY created_at ASC'
      )) || []
    );
  }

  async removeFromQueue(id: number): Promise<void> {
    await database.db?.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
  }

  async incrementRetryCount(id: number, error: string): Promise<void> {
    await database.db?.runAsync(
      'UPDATE sync_queue SET retry_count = retry_count + 1, last_error = ? WHERE id = ?',
      [error, id]
    );
  }

  async processQueue(): Promise<void> {
    const items = await this.getQueuedItems();

    for (const item of items) {
      if (item.retryCount >= 3) {
        console.warn(`Skipping item ${item.id} after 3 retries`);
        continue;
      }

      try {
        const payload = JSON.parse(item.payload);

        switch (item.operation) {
          case 'create':
            await api.post(`/${item.entityType}s/`, payload);
            break;
          case 'update':
            await api.put(`/${item.entityType}s/${item.entityId}`, payload);
            break;
          case 'delete':
            await api.delete(`/${item.entityType}s/${item.entityId}`);
            break;
        }

        // Success - remove from queue
        await this.removeFromQueue(item.id);

        // Update local sync status
        await database.db?.runAsync(
          `UPDATE ${item.entityType}s SET sync_status = 'synced' WHERE id = ?`,
          [item.entityId]
        );
      } catch (error) {
        await this.incrementRetryCount(item.id, error.message);
      }
    }
  }
}

export const syncQueue = new SyncQueueService();
```

---

## 7.4 Network Status Handling

### 7.4.1 Network Monitor Hook

```typescript
// hooks/useNetworkStatus.ts
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { syncQueue } from '../services/syncQueue';

export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const wasOffline = isConnected === false;
      const nowOnline = state.isConnected && state.isInternetReachable;

      setIsConnected(state.isConnected);
      setIsInternetReachable(state.isInternetReachable);

      // Trigger sync when coming back online
      if (wasOffline && nowOnline) {
        syncQueue.processQueue();
      }
    });

    return () => unsubscribe();
  }, [isConnected]);

  return {
    isConnected,
    isInternetReachable,
    isOffline: isConnected === false || isInternetReachable === false,
  };
};
```

### 7.4.2 Offline Indicator Component

```typescript
// components/OfflineIndicator.tsx
const OfflineIndicator = () => {
  const { isOffline } = useNetworkStatus();
  const translateY = useSharedValue(-50);

  useEffect(() => {
    translateY.value = withSpring(isOffline ? 0 : -50, { damping: 15 });
  }, [isOffline]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.muted,
          paddingVertical: 8,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        },
      ]}
    >
      <WifiOff size={16} color={colors.mutedForeground} />
      <Text style={{ color: colors.mutedForeground, fontSize: 13 }}>
        You're offline. Changes will sync when connected.
      </Text>
    </Animated.View>
  );
};
```

---

## 7.5 React Query Configuration

```typescript
// services/queryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      retry: 2,
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
      retry: 2,
    },
  },
});

// Optional: Persist queries to AsyncStorage
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'REACT_QUERY_CACHE',
});
```

### Implementation Checklist - Offline
- [ ] Install expo-sqlite
- [ ] Create database schema
- [ ] Implement DatabaseService
- [ ] Create SyncQueueService
- [ ] Set up network monitoring
- [ ] Build OfflineIndicator
- [ ] Configure React Query persistence
- [ ] Test offline task creation
- [ ] Test sync on reconnection
- [ ] Handle sync conflicts (basic)

---

# Section 8: Platform Considerations

## 8.1 iOS-Specific Features

### 8.1.1 System Integration

```
┌─────────────────────────────────────────────────────────────┐
│                    iOS FEATURES                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ✅ Biometric Authentication                                │
│     - Face ID / Touch ID for app lock                       │
│     - Expo LocalAuthentication                              │
│                                                              │
│  ✅ Quick Actions (3D Touch / Long Press)                   │
│     - New Task                                              │
│     - What's Next?                                          │
│     - Daily Plan                                            │
│                                                              │
│  ⬜ Home Screen Widgets                                      │
│     - Today widget with tasks                               │
│     - Would require React Native Widget Kit                 │
│     - Consider for v2                                       │
│                                                              │
│  ⬜ Siri Shortcuts                                           │
│     - "Hey Siri, add a task"                                │
│     - Requires native module                                │
│     - Consider for v2                                       │
│                                                              │
│  ✅ Safe Area Handling                                       │
│     - Status bar                                            │
│     - Home indicator                                        │
│     - Notch                                                 │
│                                                              │
│  ✅ Dynamic Type                                             │
│     - Respect system font size settings                     │
│     - Test with accessibility sizes                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.1.2 iOS Implementation Code

```typescript
// Biometric Authentication
import * as LocalAuthentication from 'expo-local-authentication';

const useBiometricAuth = () => {
  const authenticate = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      return { success: false, error: 'Biometrics not available' };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access AI Task Manager',
      fallbackLabel: 'Use passcode',
      cancelLabel: 'Cancel',
    });

    return result;
  };

  return { authenticate };
};
```

---

## 8.2 Android-Specific Features

### 8.2.1 System Integration

```
┌─────────────────────────────────────────────────────────────┐
│                  ANDROID FEATURES                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ✅ Biometric Authentication                                │
│     - Fingerprint / Face                                    │
│     - Same Expo LocalAuthentication                         │
│                                                              │
│  ✅ App Shortcuts (Long Press Launcher)                     │
│     - Same as iOS Quick Actions                             │
│     - expo-quick-actions                                    │
│                                                              │
│  ⬜ Home Screen Widgets                                      │
│     - Glance widgets                                        │
│     - Consider for v2                                       │
│                                                              │
│  ✅ Notification Channels                                    │
│     - Task reminders                                        │
│     - Sync notifications                                    │
│     - AI suggestions                                        │
│                                                              │
│  ✅ Material You / Dynamic Colors                            │
│     - Android 12+ automatic theming                         │
│     - expo-system-ui                                        │
│                                                              │
│  ✅ Predictive Back Gesture (Android 14+)                   │
│     - React Navigation handles this                         │
│                                                              │
│  ✅ Edge-to-Edge Display                                     │
│     - Status bar transparency                               │
│     - Navigation bar handling                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.2.2 Android Implementation Code

```typescript
// Notification Channels
import * as Notifications from 'expo-notifications';

const setupNotificationChannels = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#3D9970',
    });

    await Notifications.setNotificationChannelAsync('sync', {
      name: 'Sync Status',
      importance: Notifications.AndroidImportance.LOW,
    });

    await Notifications.setNotificationChannelAsync('ai', {
      name: 'AI Suggestions',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
};
```

---

## 8.3 Cross-Platform Accessibility

### 8.3.1 Accessibility Checklist

```
┌─────────────────────────────────────────────────────────────┐
│                  ACCESSIBILITY REQUIREMENTS                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Screen Reader Support                                      │
│  ─────────────────────────────────────────────────────────  │
│  [ ] All images have accessibilityLabel                     │
│  [ ] All buttons have accessibilityLabel                    │
│  [ ] All inputs have accessibilityLabel                     │
│  [ ] Form errors announced properly                         │
│  [ ] Custom components use accessibilityRole                │
│  [ ] Navigation actions announced                           │
│                                                              │
│  Touch Accessibility                                        │
│  ─────────────────────────────────────────────────────────  │
│  [ ] All touch targets minimum 44x44pt                      │
│  [ ] Swipe actions have button alternatives                 │
│  [ ] Double-tap alternatives for long press                 │
│                                                              │
│  Visual Accessibility                                       │
│  ─────────────────────────────────────────────────────────  │
│  [ ] Color contrast 4.5:1 minimum                          │
│  [ ] Information not conveyed by color alone               │
│  [ ] Supports Dynamic Type (iOS) / Font Scaling (Android)  │
│  [ ] Reduced motion preference respected                   │
│                                                              │
│  Cognitive Accessibility                                    │
│  ─────────────────────────────────────────────────────────  │
│  [ ] Clear, consistent navigation                          │
│  [ ] Error messages are descriptive                        │
│  [ ] Undo available for destructive actions                │
│  [ ] Timeouts can be extended                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.3.2 Accessibility Implementation

```typescript
// Accessible TaskListItem example
const TaskListItem = ({ task, onComplete, onDelete }) => {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Task: ${task.title}. Priority: ${task.priority}. ${
        task.dueDate ? `Due: ${formatDate(task.dueDate)}` : 'No due date'
      }`}
      accessibilityHint="Double tap to view details. Swipe right to complete."
      accessibilityActions={[
        { name: 'complete', label: 'Mark as complete' },
        { name: 'delete', label: 'Delete task' },
      ]}
      onAccessibilityAction={(event) => {
        switch (event.nativeEvent.actionName) {
          case 'complete':
            onComplete();
            break;
          case 'delete':
            onDelete();
            break;
        }
      }}
    >
      {/* Task content */}
    </TouchableOpacity>
  );
};
```

### Implementation Checklist - Platform
- [ ] Set up biometric auth (both platforms)
- [ ] Configure quick actions/app shortcuts
- [ ] Handle safe areas properly
- [ ] Set up notification channels (Android)
- [ ] Test Dynamic Type (iOS)
- [ ] Test font scaling (Android)
- [ ] Audit accessibility labels
- [ ] Test with VoiceOver (iOS)
- [ ] Test with TalkBack (Android)
- [ ] Verify color contrast ratios

---

# Section 9: Implementation Phases

## 9.1 Phase Overview

```
┌─────────────────────────────────────────────────────────────┐
│                  IMPLEMENTATION PHASES                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Phase 1: Foundation ░░░░░░░░░░░░░░░░░░░░░░░░░░   Weeks 1-2 │
│  Phase 2: Core Tasks ░░░░░░░░░░░░░░░░░░░░░░░░░░   Weeks 3-4 │
│  Phase 3: Calendar & Journal ░░░░░░░░░░░░░░░░░░   Weeks 5-6 │
│  Phase 4: AI Features ░░░░░░░░░░░░░░░░░░░░░░░░░   Weeks 7-8 │
│  Phase 5: Offline & Polish ░░░░░░░░░░░░░░░░░░░░   Weeks 9-10│
│  Phase 6: Launch Prep ░░░░░░░░░░░░░░░░░░░░░░░░░░  Weeks 11-12│
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 9.2 Phase 1: Foundation (Weeks 1-2)

### Goals
- Project setup and configuration
- Navigation structure
- Design system implementation
- Base component library

### Deliverables

```
Week 1:
├── [ ] Initialize Expo project with TypeScript
├── [ ] Configure ESLint, Prettier
├── [ ] Set up folder structure
├── [ ] Install core dependencies
│       ├── expo-router
│       ├── react-native-reanimated
│       ├── react-native-gesture-handler
│       ├── @tanstack/react-query
│       ├── zustand
│       └── nativewind
├── [ ] Create theme provider
│       ├── Colors (light/dark)
│       ├── Typography
│       ├── Spacing
│       └── Shadows
└── [ ] Set up navigation structure
        ├── Auth stack
        ├── Tab navigator
        └── Modal stack

Week 2:
├── [ ] Build base components
│       ├── Button (all variants)
│       ├── Card
│       ├── TextInput
│       ├── IconButton
│       └── FAB
├── [ ] Configure API client (Axios)
├── [ ] Set up React Query
├── [ ] Create authentication flow
│       ├── Login screen
│       ├── Register screen
│       └── Auth state management
└── [ ] Test on iOS and Android simulators
```

### Phase 1 Success Criteria
- [ ] App launches on both platforms
- [ ] Can navigate between tabs
- [ ] Theme switching works
- [ ] User can log in
- [ ] API calls succeed

---

## 9.3 Phase 2: Core Task Management (Weeks 3-4)

### Goals
- Complete task management flow
- Dashboard implementation
- Swipe gestures and animations

### Deliverables

```
Week 3:
├── [ ] Dashboard screen
│       ├── GreetingHeader
│       ├── QuickStatsRow
│       ├── TaskPreviewList
│       └── MeetingPreviewList
├── [ ] Task list screen
│       ├── SearchInput
│       ├── FilterChips
│       ├── SectionList with headers
│       └── TaskListItem
├── [ ] Connect to tasks API
└── [ ] Add pull-to-refresh

Week 4:
├── [ ] Quick Add task bottom sheet
│       ├── SmartTextInput
│       ├── QuickDateChips
│       └── AI preview (mock)
├── [ ] Task detail screen
│       ├── Task header
│       ├── Status selector
│       └── Edit/delete actions
├── [ ] Implement swipe gestures
│       ├── Swipe to complete
│       ├── Swipe to delete
│       └── Undo toast
├── [ ] Add task completion animation
└── [ ] Add haptic feedback
```

### Phase 2 Success Criteria
- [ ] Can view all tasks
- [ ] Can create new tasks
- [ ] Can complete tasks with swipe
- [ ] Can delete tasks with undo
- [ ] Dashboard shows accurate stats

---

## 9.4 Phase 3: Calendar & Journal (Weeks 5-6)

### Goals
- Calendar/meetings functionality
- Journal system
- More menu screen

### Deliverables

```
Week 5:
├── [ ] More menu screen
│       ├── Menu items
│       ├── Google account status
│       └── App version footer
├── [ ] Calendar screen
│       ├── Date selector
│       ├── Meeting list
│       └── Empty state
├── [ ] Meeting detail screen
├── [ ] Create meeting modal
└── [ ] Connect to meetings API

Week 6:
├── [ ] Journal list screen
│       ├── Monthly grouping
│       ├── JournalCard
│       └── Empty state
├── [ ] Journal entry screen
│       ├── MoodSelector
│       ├── WritingPromptCard
│       ├── Auto-growing input
│       └── Auto-save
├── [ ] Connect to journals API
└── [ ] Test full user flows
```

### Phase 3 Success Criteria
- [ ] Can view calendar and meetings
- [ ] Can create meetings
- [ ] Can view journal entries
- [ ] Can create journal entries with mood
- [ ] All screens have loading/empty states

---

## 9.5 Phase 4: AI Features (Weeks 7-8)

### Goals
- AI-powered features
- Daily planner
- Journal insights

### Deliverables

```
Week 7:
├── [ ] Smart Task Input
│       ├── Natural language parsing
│       ├── AI preview card
│       └── Loading states
├── [ ] Daily Planner screen
│       ├── DateNavigator
│       ├── TimeBlockCard
│       ├── Timeline view
│       └── Regenerate button
├── [ ] Connect to AI endpoints
└── [ ] AI loading animation

Week 8:
├── [ ] Insights screen
│       ├── Weekly summary card
│       ├── Mood trend visualization
│       └── Productivity stats
├── [ ] Journal insights panel
│       ├── AI summary
│       ├── Sentiment indicator
│       └── Extracted tasks
├── [ ] AI error handling
└── [ ] Test AI features end-to-end
```

### Phase 4 Success Criteria
- [ ] Natural language task creation works
- [ ] Daily plan generates correctly
- [ ] Insights display properly
- [ ] AI features have proper loading states
- [ ] Graceful degradation when AI fails

---

## 9.6 Phase 5: Offline & Polish (Weeks 9-10)

### Goals
- Offline support
- Animation polish
- Performance optimization

### Deliverables

```
Week 9:
├── [ ] Set up SQLite database
├── [ ] Implement sync queue
├── [ ] Add network monitoring
├── [ ] Create offline indicator
├── [ ] Cache task/meeting/journal data
└── [ ] Test offline task creation

Week 10:
├── [ ] Google sync integration
│       ├── Calendar sync
│       └── Tasks sync
├── [ ] Animation polish pass
│       ├── Screen transitions
│       ├── Component animations
│       └── Micro-interactions
├── [ ] Performance optimization
│       ├── List virtualization
│       ├── Image optimization
│       └── Bundle size analysis
└── [ ] Memory leak testing
```

### Phase 5 Success Criteria
- [ ] App works offline
- [ ] Data syncs when online
- [ ] Animations are smooth (60fps)
- [ ] No memory leaks
- [ ] Google sync works

---

## 9.7 Phase 6: Launch Prep (Weeks 11-12)

### Goals
- Production readiness
- App store preparation
- Beta testing

### Deliverables

```
Week 11:
├── [ ] Accessibility audit
│       ├── Screen reader testing
│       ├── Touch target verification
│       └── Color contrast check
├── [ ] Security review
│       ├── Token storage
│       ├── API security
│       └── Biometric implementation
├── [ ] Error tracking setup (Sentry)
├── [ ] Analytics integration
└── [ ] Privacy policy / Terms

Week 12:
├── [ ] App Store assets
│       ├── App icon (all sizes)
│       ├── Screenshots (all devices)
│       ├── App description
│       └── Keywords
├── [ ] Play Store assets
│       ├── Feature graphic
│       ├── Screenshots
│       └── Store listing
├── [ ] TestFlight / Internal testing
├── [ ] Bug fixes from beta
└── [ ] Final submission preparation
```

### Phase 6 Success Criteria
- [ ] Passes accessibility audit
- [ ] Security review complete
- [ ] All app store assets ready
- [ ] Beta testing complete
- [ ] No critical bugs
- [ ] Ready for submission

---

# Section 10: Testing Strategy

## 10.1 Testing Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    TESTING PYRAMID                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    ┌─────────┐                              │
│                    │   E2E   │  10%                         │
│                    │ (Detox) │                              │
│                ┌───┴─────────┴───┐                          │
│                │  Integration    │  20%                     │
│                │  (Component)    │                          │
│            ┌───┴─────────────────┴───┐                      │
│            │       Unit Tests        │  70%                 │
│            │    (Jest + RNTL)        │                      │
│            └─────────────────────────┘                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 10.2 Unit Testing

### Configuration

```typescript
// jest.config.js
module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{ts,tsx}',
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

### Example Tests

```typescript
// __tests__/components/TaskListItem.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { TaskListItem } from '../components/TaskListItem';

describe('TaskListItem', () => {
  const mockTask = {
    id: '1',
    title: 'Test task',
    status: 'todo',
    priority: 'high',
    dueDate: new Date('2025-12-01'),
  };

  it('renders task title', () => {
    const { getByText } = render(
      <TaskListItem task={mockTask} onComplete={jest.fn()} onDelete={jest.fn()} />
    );

    expect(getByText('Test task')).toBeTruthy();
  });

  it('displays priority indicator', () => {
    const { getByTestId } = render(
      <TaskListItem task={mockTask} onComplete={jest.fn()} onDelete={jest.fn()} />
    );

    const indicator = getByTestId('priority-indicator');
    expect(indicator.props.style.backgroundColor).toBe('#E74C3C'); // Urgent color
  });

  it('calls onComplete when checkbox pressed', () => {
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <TaskListItem task={mockTask} onComplete={onComplete} onDelete={jest.fn()} />
    );

    fireEvent.press(getByTestId('checkbox'));
    expect(onComplete).toHaveBeenCalledWith('1');
  });
});
```

---

## 10.3 E2E Testing (Detox)

### Configuration

```javascript
// .detoxrc.js
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/TaskManager.app',
      build: 'xcodebuild -workspace ios/TaskManager.xcworkspace -scheme TaskManager -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: { type: 'iPhone 14' },
    },
    emulator: {
      type: 'android.emulator',
      device: { avdName: 'Pixel_4_API_30' },
    },
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
  },
};
```

### Critical E2E Flows

```typescript
// e2e/taskFlow.test.js
describe('Task Management Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should create a new task', async () => {
    // Navigate to tasks
    await element(by.id('tab-tasks')).tap();

    // Open quick add
    await element(by.id('fab-add-task')).tap();

    // Enter task details
    await element(by.id('task-input')).typeText('Call mom tomorrow at 3pm');

    // Wait for AI preview
    await waitFor(element(by.id('ai-preview')))
      .toBeVisible()
      .withTimeout(3000);

    // Create task
    await element(by.id('create-task-button')).tap();

    // Verify task appears in list
    await expect(element(by.text('Call mom'))).toBeVisible();
  });

  it('should complete a task with swipe', async () => {
    await element(by.id('tab-tasks')).tap();

    // Swipe right on first task
    await element(by.id('task-item-1')).swipe('right', 'fast', 0.5);

    // Verify completion animation
    await waitFor(element(by.id('task-item-1')))
      .not.toBeVisible()
      .withTimeout(1000);

    // Verify undo toast appears
    await expect(element(by.id('undo-toast'))).toBeVisible();
  });

  it('should work offline and sync', async () => {
    // Disable network
    await device.setNetworkCondition({
      offline: true,
    });

    // Create task while offline
    await element(by.id('fab-add-task')).tap();
    await element(by.id('task-input')).typeText('Offline task');
    await element(by.id('create-task-button')).tap();

    // Verify offline indicator
    await expect(element(by.id('offline-indicator'))).toBeVisible();

    // Re-enable network
    await device.setNetworkCondition({
      offline: false,
    });

    // Wait for sync
    await waitFor(element(by.id('offline-indicator')))
      .not.toBeVisible()
      .withTimeout(5000);

    // Verify task synced
    await expect(element(by.text('Offline task'))).toBeVisible();
  });
});
```

---

## 10.4 Device Testing Matrix

```
┌─────────────────────────────────────────────────────────────┐
│                  DEVICE TESTING MATRIX                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  iOS Devices                                                │
│  ─────────────────────────────────────────────────────────  │
│  [ ] iPhone SE (3rd gen)    - Smallest supported            │
│  [ ] iPhone 14              - Standard size                 │
│  [ ] iPhone 14 Pro Max      - Largest screen                │
│  [ ] iPhone 15 Pro          - Dynamic Island                │
│  [ ] iPad Air               - Tablet layout (if supporting) │
│                                                              │
│  Android Devices                                            │
│  ─────────────────────────────────────────────────────────  │
│  [ ] Pixel 4a               - Smaller Android               │
│  [ ] Pixel 7                - Stock Android                 │
│  [ ] Samsung Galaxy S23     - Samsung UI                    │
│  [ ] Samsung Galaxy Fold    - Foldable (basic compat)      │
│                                                              │
│  Testing Focus                                              │
│  ─────────────────────────────────────────────────────────  │
│  [ ] Small screens (content doesn't overflow)              │
│  [ ] Large screens (content scales appropriately)          │
│  [ ] Notch/Dynamic Island (safe areas work)                │
│  [ ] Different aspect ratios                               │
│  [ ] Dark mode on all devices                              │
│  [ ] Accessibility font sizes                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 10.5 Performance Testing

### Metrics to Monitor

| Metric | Target | Tool |
|--------|--------|------|
| App launch time | < 2s | Flipper |
| Time to interactive | < 3s | Flipper |
| Frame rate | 60 fps | Flipper |
| Memory usage | < 200MB | Xcode Instruments / Android Profiler |
| Bundle size | < 50MB | `npx expo export` |
| API response time | < 500ms | Network tab |

### Performance Test Script

```typescript
// scripts/performanceTest.ts
import { performance } from 'perf_hooks';

const measureAppStart = async () => {
  const start = performance.now();

  // Launch app
  await device.launchApp({ newInstance: true });

  // Wait for home screen
  await waitFor(element(by.id('dashboard-screen')))
    .toBeVisible()
    .withTimeout(5000);

  const end = performance.now();
  const launchTime = end - start;

  console.log(`App launch time: ${launchTime}ms`);

  if (launchTime > 2000) {
    throw new Error(`App launch time ${launchTime}ms exceeds 2000ms target`);
  }
};
```

### Implementation Checklist - Testing
- [ ] Set up Jest with React Native Testing Library
- [ ] Write unit tests for services
- [ ] Write component tests
- [ ] Set up Detox for E2E
- [ ] Write critical flow E2E tests
- [ ] Test on iOS devices (3+ devices)
- [ ] Test on Android devices (3+ devices)
- [ ] Run accessibility tests
- [ ] Measure performance metrics
- [ ] Set up CI/CD test automation

---

# Document Summary

## Implementation Progress Tracker

### Overall Progress

| Phase | Status | Completion |
|-------|--------|------------|
| Phase 1: Foundation | [ ] Not Started | 0% |
| Phase 2: Core Tasks | [ ] Not Started | 0% |
| Phase 3: Calendar & Journal | [ ] Not Started | 0% |
| Phase 4: AI Features | [ ] Not Started | 0% |
| Phase 5: Offline & Polish | [ ] Not Started | 0% |
| Phase 6: Launch Prep | [ ] Not Started | 0% |

### Component Completion

| Category | Done | Total | Progress |
|----------|------|-------|----------|
| Buttons | 0 | 6 | ░░░░░░░░░░ 0% |
| Cards | 0 | 6 | ░░░░░░░░░░ 0% |
| Inputs | 0 | 6 | ░░░░░░░░░░ 0% |
| Feedback | 0 | 4 | ░░░░░░░░░░ 0% |
| Navigation | 0 | 4 | ░░░░░░░░░░ 0% |

### Screen Completion

| Screen | Status |
|--------|--------|
| Dashboard | [ ] Not Started |
| Task List | [ ] Not Started |
| Task Detail | [ ] Not Started |
| Quick Add | [ ] Not Started |
| Daily Planner | [ ] Not Started |
| Calendar | [ ] Not Started |
| Meeting Detail | [ ] Not Started |
| Journal List | [ ] Not Started |
| Journal Entry | [ ] Not Started |
| Insights | [ ] Not Started |
| More Menu | [ ] Not Started |
| Settings | [ ] Not Started |

---

## Quick Reference

### Key Files to Create

```
/mobile
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Dashboard
│   │   ├── tasks.tsx          # Task List
│   │   ├── today.tsx          # Daily Planner
│   │   └── more.tsx           # More Menu
│   ├── task/[id].tsx          # Task Detail
│   ├── meeting/[id].tsx       # Meeting Detail
│   ├── journal/[id].tsx       # Journal Detail
│   └── _layout.tsx            # Root layout
├── components/
│   ├── ui/                    # Base components
│   ├── tasks/                 # Task components
│   ├── meetings/              # Meeting components
│   ├── journal/               # Journal components
│   └── ai/                    # AI components
├── theme/
│   ├── colors.ts
│   ├── typography.ts
│   ├── spacing.ts
│   └── index.ts
├── services/
│   ├── api.ts
│   ├── database.ts
│   └── syncQueue.ts
├── hooks/
│   ├── useNetworkStatus.ts
│   └── useTasks.ts
└── stores/
    └── authStore.ts
```

### Design Token Quick Reference

```typescript
// Colors
primary: '#3D9970'      // Sage green
accent: '#9B59B6'       // AI purple
background: '#FDFCFA'   // Light mode
foreground: '#1A2B36'   // Text

// Spacing
sm: 8    // Tight
md: 16   // Standard
lg: 24   // Section
xl: 32   // Major

// Border Radius
sm: 6    // Badges
md: 8    // Inputs
lg: 12   // Cards
full: 9999  // Pills

// Touch Targets
minimum: 44   // Points (44x44)
button: 48    // Button height
input: 48     // Input height
```

---

## End of Blueprint Document

**Document Version:** 1.0
**Total Pages:** ~110 (Part 1 + Part 2)
**Created:** December 1, 2025

For questions or updates, refer to the project's `.claude/memory/` files for current context and decisions.
