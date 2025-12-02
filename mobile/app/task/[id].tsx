import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  Flag,
  Clock,
  Trash2,
  CheckCircle2,
  Circle,
  Edit3,
  Save,
  X,
} from 'lucide-react-native';
import { useTheme } from '../../src/theme';
import { useTask, useUpdateTask, useDeleteTask, toast } from '../../src/hooks';
import { IconButton } from '../../src/components/ui/IconButton';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';

const PRIORITIES = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f97316' },
  { value: 'high', label: 'High', color: '#ef4444' },
  { value: 'urgent', label: 'Urgent', color: '#dc2626' },
] as const;

const STATUSES = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
] as const;

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, borderRadius, getShadow } = useTheme();

  const { data: task, isLoading, isError, refetch } = useTask(id || '');
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [editedPriority, setEditedPriority] = useState<string>('medium');
  const [editedStatus, setEditedStatus] = useState<string>('todo');

  const getPriorityConfig = useCallback((priority: string) => {
    return PRIORITIES.find((p) => p.value === priority) || PRIORITIES[1];
  }, []);

  const getStatusLabel = useCallback((status: string) => {
    return STATUSES.find((s) => s.value === status)?.label || 'To Do';
  }, []);

  const formatDate = useCallback((dateString: string | null) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  const formatDateTime = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }, []);

  const handleStartEdit = useCallback(() => {
    if (!task) return;
    setEditedTitle(task.title);
    setEditedDescription(task.description || '');
    setEditedPriority(task.priority);
    setEditedStatus(task.status);
    setIsEditing(true);
  }, [task]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!task || !editedTitle.trim()) return;

    try {
      await updateTaskMutation.mutateAsync({
        id: task.id,
        data: {
          title: editedTitle.trim(),
          description: editedDescription.trim() || undefined,
          priority: editedPriority,
          status: editedStatus,
        },
      });
      toast.success('Task updated', 'Changes have been saved');
      setIsEditing(false);
    } catch (error) {
      toast.error('Update failed', 'Could not save changes');
    }
  }, [task, editedTitle, editedDescription, editedPriority, editedStatus, updateTaskMutation]);

  const handleToggleComplete = useCallback(async () => {
    if (!task) return;

    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    try {
      await updateTaskMutation.mutateAsync({
        id: task.id,
        data: { status: newStatus },
      });
      toast.success(
        newStatus === 'completed' ? 'Task completed' : 'Task reopened',
        newStatus === 'completed' ? 'Nice work!' : 'Task is back on your list'
      );
    } catch (error) {
      toast.error('Action failed', 'Could not update task status');
    }
  }, [task, updateTaskMutation]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!task) return;
          try {
            await deleteTaskMutation.mutateAsync(task.id);
            toast.success('Task deleted', 'Task has been removed');
            router.back();
          } catch (error) {
            toast.error('Delete failed', 'Could not delete the task');
          }
        },
      },
    ]);
  }, [task, deleteTaskMutation, router]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !task) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.header}>
          <IconButton icon="ArrowLeft" onPress={() => router.back()} />
        </View>
        <EmptyState
          icon="AlertCircle"
          title="Task not found"
          description="This task may have been deleted or doesn't exist."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const priorityConfig = getPriorityConfig(task.priority);
  const isCompleted = task.status === 'completed';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <IconButton icon="ArrowLeft" onPress={() => router.back()} />
        <View style={styles.headerActions}>
          {isEditing ? (
            <>
              <IconButton icon="X" onPress={handleCancelEdit} />
              <IconButton icon="Save" onPress={handleSaveEdit} />
            </>
          ) : (
            <>
              <IconButton icon="Edit3" onPress={handleStartEdit} />
              <IconButton icon="Trash2" onPress={handleDelete} />
            </>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <TouchableOpacity onPress={handleToggleComplete} disabled={isEditing}>
            {isCompleted ? (
              <CheckCircle2 size={28} color={colors.primary} />
            ) : (
              <Circle size={28} color={colors.border} />
            )}
          </TouchableOpacity>

          {isEditing ? (
            <TextInput
              style={[
                styles.titleInput,
                {
                  color: colors.foreground,
                  borderBottomColor: colors.primary,
                },
              ]}
              value={editedTitle}
              onChangeText={setEditedTitle}
              placeholder="Task title"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
          ) : (
            <Text
              style={[
                styles.title,
                {
                  color: isCompleted ? colors.mutedForeground : colors.foreground,
                  textDecorationLine: isCompleted ? 'line-through' : 'none',
                },
              ]}
            >
              {task.title}
            </Text>
          )}
        </View>

        {/* Priority & Status */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Flag size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Priority</Text>
            </View>
            {isEditing ? (
              <View style={styles.priorityChips}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: editedPriority === p.value ? p.color : colors.muted,
                        borderRadius: borderRadius.full,
                      },
                    ]}
                    onPress={() => setEditedPriority(p.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: editedPriority === p.value ? '#fff' : colors.mutedForeground },
                      ]}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: priorityConfig.color, borderRadius: borderRadius.full },
                ]}
              >
                <Text style={styles.priorityText}>{priorityConfig.label}</Text>
              </View>
            )}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Clock size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Status</Text>
            </View>
            {isEditing ? (
              <View style={styles.statusChips}>
                {STATUSES.map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: editedStatus === s.value ? colors.primary : colors.muted,
                        borderRadius: borderRadius.full,
                      },
                    ]}
                    onPress={() => setEditedStatus(s.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: editedStatus === s.value ? '#fff' : colors.mutedForeground },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={[styles.statusText, { color: colors.foreground }]}>
                {getStatusLabel(task.status)}
              </Text>
            )}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Calendar size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Due Date</Text>
            </View>
            <Text style={[styles.dateText, { color: colors.foreground }]}>
              {formatDate(task.due_date)}
            </Text>
          </View>
        </Card>

        {/* Description */}
        <Card style={styles.descriptionCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Description</Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.descriptionInput,
                {
                  color: colors.foreground,
                  backgroundColor: colors.muted,
                  borderRadius: borderRadius.md,
                },
              ]}
              value={editedDescription}
              onChangeText={setEditedDescription}
              placeholder="Add a description..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
            />
          ) : (
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {task.description || 'No description added'}
            </Text>
          )}
        </Card>

        {/* Timestamps */}
        <Card style={styles.timestampCard}>
          <View style={styles.timestampRow}>
            <Text style={[styles.timestampLabel, { color: colors.mutedForeground }]}>Created</Text>
            <Text style={[styles.timestampValue, { color: colors.foreground }]}>
              {formatDateTime(task.created_at)}
            </Text>
          </View>
          <View style={styles.timestampRow}>
            <Text style={[styles.timestampLabel, { color: colors.mutedForeground }]}>
              Last Updated
            </Text>
            <Text style={[styles.timestampValue, { color: colors.foreground }]}>
              {formatDateTime(task.updated_at)}
            </Text>
          </View>
        </Card>

        {/* Quick Actions */}
        {!isEditing && (
          <View style={styles.actionsContainer}>
            <PrimaryButton
              title={isCompleted ? 'Mark Incomplete' : 'Mark Complete'}
              onPress={handleToggleComplete}
            />
            <SecondaryButton title="Delete Task" onPress={handleDelete} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  titleInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    borderBottomWidth: 2,
    paddingBottom: 4,
  },
  infoCard: {
    padding: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  priorityBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  priorityText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  priorityChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  descriptionCard: {
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  descriptionInput: {
    fontSize: 15,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  timestampCard: {
    padding: 16,
    marginBottom: 24,
  },
  timestampRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  timestampLabel: {
    fontSize: 13,
  },
  timestampValue: {
    fontSize: 13,
  },
  actionsContainer: {
    gap: 12,
  },
});
