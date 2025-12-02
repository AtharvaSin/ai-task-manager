import React, { useState, useCallback, useMemo, useRef } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import BottomSheet from '@gorhom/bottom-sheet';
import { useTheme } from '../../src/theme';
import { useTasks, useUpdateTask, useDeleteTask, taskKeys } from '../../src/hooks/useTasks';
import { ScreenHeader } from '../../src/components/ui/ScreenHeader';
import { SearchInput } from '../../src/components/ui/SearchInput';
import { FilterChips } from '../../src/components/ui/FilterChips';
import { SwipeableTaskItem } from '../../src/components/tasks/SwipeableTaskItem';
import { QuickAddSheet } from '../../src/components/tasks/QuickAddSheet';
import { FAB } from '../../src/components/ui/FAB';
import { EmptyState } from '../../src/components/ui/EmptyState';

type TaskStatus = 'all' | 'todo' | 'in_progress' | 'completed';

// Helper to format relative date for display
const formatDueDate = (dateString: string | null): string | null => {
  if (!dateString) return null;

  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Reset times for date comparison
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

  let dayPart = '';
  if (dateOnly.getTime() === todayOnly.getTime()) {
    dayPart = 'Today';
  } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
    dayPart = 'Tomorrow';
  } else {
    dayPart = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  // If there's a specific time, add it
  const hasTime = date.getHours() !== 0 || date.getMinutes() !== 0;
  if (hasTime) {
    const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${dayPart}, ${timePart}`;
  }

  return dayPart;
};

export default function TasksScreen() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<TaskStatus>('all');

  // API hooks
  const { data: tasks, isLoading, isError, isRefetching } = useTasks();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'todo', label: 'To Do' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
  ];

  // Transform and filter tasks
  const filteredTasks = useMemo(() => {
    if (!tasks) return [];

    return tasks
      .filter((task) => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = selectedFilter === 'all' || task.status === selectedFilter;
        return matchesSearch && matchesFilter;
      })
      .map((task) => ({
        id: task.id,
        title: task.title,
        priority: task.priority as 'low' | 'medium' | 'high' | 'urgent',
        status: task.status as 'todo' | 'in_progress' | 'completed',
        dueDate: formatDueDate(task.due_date),
      }));
  }, [tasks, searchQuery, selectedFilter]);

  const onRefresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: taskKeys.all });
  }, [queryClient]);

  const handleComplete = useCallback(
    (taskId: string) => {
      const task = tasks?.find((t) => t.id === taskId);
      if (!task) return;

      const newStatus = task.status === 'completed' ? 'todo' : 'completed';
      updateTaskMutation.mutate({ id: taskId, data: { status: newStatus } });
    },
    [tasks, updateTaskMutation]
  );

  const handleDelete = useCallback(
    (taskId: string) => {
      deleteTaskMutation.mutate(taskId);
    },
    [deleteTaskMutation]
  );

  const handleAddTask = useCallback(() => {
    bottomSheetRef.current?.expand();
  }, []);

  const handleCloseSheet = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <ScreenHeader title="Tasks" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading tasks...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <ScreenHeader title="Tasks" />
        <EmptyState
          icon="AlertCircle"
          title="Unable to load tasks"
          description="We couldn't load your tasks. Please check your connection and try again."
          actionLabel="Retry"
          onAction={onRefresh}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader title="Tasks" />

      <View style={styles.searchContainer}>
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search tasks..."
        />
      </View>

      <View style={styles.filterContainer}>
        <FilterChips
          options={filterOptions}
          selectedId={selectedFilter}
          onSelect={(id) => setSelectedFilter(id as TaskStatus)}
        />
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SwipeableTaskItem
            task={item}
            onComplete={() => handleComplete(item.id)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredTasks.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="No tasks found"
            description={searchQuery ? 'Try adjusting your search' : 'Start by adding your first task'}
            actionLabel="Add Task"
            onAction={handleAddTask}
          />
        }
      />

      <FAB onPress={handleAddTask} />

      <QuickAddSheet ref={bottomSheetRef} onClose={handleCloseSheet} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyListContent: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
});
