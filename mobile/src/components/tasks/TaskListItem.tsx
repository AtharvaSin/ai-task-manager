import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Circle, CheckCircle2 } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';

type Priority = 'low' | 'medium' | 'high' | 'urgent';
type Status = 'todo' | 'in_progress' | 'completed';

interface Task {
  id: string;
  title: string;
  priority: Priority;
  status: Status;
  dueDate: string | null;
}

interface TaskListItemProps {
  task: Task;
  onComplete: () => void;
  onDelete: () => void;
}

export const TaskListItem: React.FC<TaskListItemProps> = ({
  task,
  onComplete,
  onDelete,
}) => {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();

  const checkScale = useSharedValue(1);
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
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );

    rowOpacity.value = withTiming(0.5, { duration: 200 }, () => {
      runOnJS(onComplete)();
    });
  };

  const checkboxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const rowStyle = useAnimatedStyle(() => ({
    opacity: rowOpacity.value,
  }));

  const isCompleted = task.status === 'completed';

  return (
    <Animated.View style={rowStyle}>
      <TouchableOpacity
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
        onPress={() => router.push(`/task/${task.id}`)}
        activeOpacity={0.7}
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
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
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
    marginLeft: 12,
  },
  dueDate: {
    fontSize: 13,
    marginLeft: 8,
  },
});
