import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Circle } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Card } from '../ui/Card';

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
}

interface TaskPreviewListProps {
  tasks: Task[];
}

export const TaskPreviewList: React.FC<TaskPreviewListProps> = ({ tasks }) => {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();

  const getPriorityColor = (priority: Task['priority']) => {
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

  return (
    <View>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Upcoming Tasks
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/tasks')}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Card style={{ padding: 0 }}>
        {tasks.map((task, index) => (
          <TouchableOpacity
            key={task.id}
            style={[
              styles.taskItem,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: index < tasks.length - 1 ? 1 : 0,
              },
            ]}
            onPress={() => router.push(`/task/${task.id}`)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: getPriorityColor(task.priority) },
              ]}
            />
            <Circle size={20} color={colors.border} style={styles.checkbox} />
            <Text
              style={[styles.taskTitle, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
            <Text style={[styles.dueDate, { color: colors.mutedForeground }]}>
              {task.dueDate}
            </Text>
          </TouchableOpacity>
        ))}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  checkbox: {
    marginRight: 12,
  },
  taskTitle: {
    flex: 1,
    fontSize: 15,
  },
  dueDate: {
    fontSize: 13,
    marginLeft: 8,
  },
});
