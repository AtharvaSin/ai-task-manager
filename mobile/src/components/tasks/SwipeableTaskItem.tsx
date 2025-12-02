import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Circle, CheckCircle2, Trash2, Edit3 } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
  useAnimatedGestureHandler,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { PanGestureHandler, PanGestureHandlerGestureEvent } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 80;
const DELETE_THRESHOLD = SCREEN_WIDTH * 0.4;

type Priority = 'low' | 'medium' | 'high' | 'urgent';
type Status = 'todo' | 'in_progress' | 'completed';

interface Task {
  id: string;
  title: string;
  priority: Priority;
  status: Status;
  dueDate: string | null;
}

interface SwipeableTaskItemProps {
  task: Task;
  onComplete: () => void;
  onDelete: () => void;
  onEdit?: () => void;
}

export const SwipeableTaskItem: React.FC<SwipeableTaskItemProps> = ({
  task,
  onComplete,
  onDelete,
  onEdit,
}) => {
  const { colors, borderRadius, getShadow } = useTheme();
  const router = useRouter();

  const translateX = useSharedValue(0);
  const checkScale = useSharedValue(1);
  const rowHeight = useSharedValue(60);
  const rowOpacity = useSharedValue(1);

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return colors.priorityUrgent;
      case 'high':
        return colors.priorityHigh;
      case 'medium':
        return colors.priorityMedium;
      default:
        return colors.priorityLow;
    }
  };

  const handleComplete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    checkScale.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    rowOpacity.value = withTiming(0.6, { duration: 200 }, () => {
      runOnJS(onComplete)();
    });
  };

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

    rowHeight.value = withTiming(0, { duration: 200 });
    rowOpacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(onDelete)();
    });
  };

  const handleEdit = () => {
    translateX.value = withSpring(0);
    if (onEdit) {
      onEdit();
    } else {
      router.push(`/task/${task.id}`);
    }
  };

  const gestureHandler = useAnimatedGestureHandler<
    PanGestureHandlerGestureEvent,
    { startX: number }
  >({
    onStart: (_, context) => {
      context.startX = translateX.value;
    },
    onActive: (event, context) => {
      const newTranslateX = context.startX + event.translationX;
      // Allow swipe left (negative) and limited right swipe
      translateX.value = Math.max(
        -DELETE_THRESHOLD - 20,
        Math.min(SWIPE_THRESHOLD + 20, newTranslateX)
      );
    },
    onEnd: (event) => {
      // Swipe left to delete
      if (translateX.value < -DELETE_THRESHOLD) {
        translateX.value = withTiming(-SCREEN_WIDTH, { duration: 200 });
        runOnJS(handleDelete)();
      }
      // Swipe left to reveal actions
      else if (translateX.value < -SWIPE_THRESHOLD / 2) {
        translateX.value = withSpring(-SWIPE_THRESHOLD);
      }
      // Swipe right to edit
      else if (translateX.value > SWIPE_THRESHOLD / 2) {
        runOnJS(handleEdit)();
        translateX.value = withSpring(0);
      }
      // Snap back
      else {
        translateX.value = withSpring(0);
      }
    },
  });

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    height: rowHeight.value,
    opacity: rowOpacity.value,
  }));

  const rightActionsStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const leftActionsStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const deleteBackgroundStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolate(
      Math.abs(translateX.value),
      [SWIPE_THRESHOLD, DELETE_THRESHOLD],
      [0, 1],
      Extrapolate.CLAMP
    );
    return {
      backgroundColor: backgroundColor > 0.5 ? colors.destructive : colors.muted,
    };
  });

  const checkboxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const isCompleted = task.status === 'completed';

  return (
    <Animated.View style={[styles.outerContainer, containerStyle]}>
      {/* Right actions (Delete) - revealed on swipe left */}
      <Animated.View
        style={[
          styles.actionsContainer,
          styles.rightActions,
          rightActionsStyle,
          deleteBackgroundStyle,
        ]}
      >
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleDelete}
          activeOpacity={0.7}
        >
          <Trash2 size={22} color="#fff" />
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Left actions (Edit) - revealed on swipe right */}
      <Animated.View
        style={[
          styles.actionsContainer,
          styles.leftActions,
          { backgroundColor: colors.primary },
          leftActionsStyle,
        ]}
      >
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleEdit}
          activeOpacity={0.7}
        >
          <Edit3 size={22} color="#fff" />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Main row content */}
      <PanGestureHandler onGestureEvent={gestureHandler} activeOffsetX={[-10, 10]}>
        <Animated.View
          style={[
            styles.container,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
            rowStyle,
          ]}
        >
          <View
            style={[
              styles.priorityIndicator,
              { backgroundColor: getPriorityColor(task.priority) },
            ]}
          />

          <Animated.View style={checkboxStyle}>
            <TouchableOpacity
              onPress={handleComplete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {isCompleted ? (
                <CheckCircle2 size={22} color={colors.primary} />
              ) : (
                <Circle size={22} color={colors.border} />
              )}
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={styles.contentContainer}
            onPress={() => router.push(`/task/${task.id}`)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.title,
                {
                  color: isCompleted ? colors.mutedForeground : colors.foreground,
                  textDecorationLine: isCompleted ? 'line-through' : 'none',
                },
              ]}
              numberOfLines={1}
            >
              {task.title}
            </Text>

            {task.dueDate && (
              <Text style={[styles.dueDate, { color: colors.mutedForeground }]}>
                {task.dueDate}
              </Text>
            )}
          </TouchableOpacity>
        </Animated.View>
      </PanGestureHandler>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    overflow: 'hidden',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  priorityIndicator: {
    width: 4,
    height: 32,
    borderRadius: 2,
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
  },
  dueDate: {
    fontSize: 13,
    marginLeft: 8,
  },
  actionsContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: SWIPE_THRESHOLD + 20,
  },
  rightActions: {
    right: 0,
  },
  leftActions: {
    left: 0,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});
