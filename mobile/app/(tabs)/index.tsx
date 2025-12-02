import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '../../src/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useDashboard, dashboardKeys } from '../../src/hooks/useDashboard';
import { GreetingHeader } from '../../src/components/dashboard/GreetingHeader';
import { QuickStatsRow } from '../../src/components/dashboard/QuickStatsRow';
import { AIBriefingCard } from '../../src/components/dashboard/AIBriefingCard';
import { TaskPreviewList } from '../../src/components/dashboard/TaskPreviewList';
import { MeetingPreviewList } from '../../src/components/dashboard/MeetingPreviewList';
import { FAB } from '../../src/components/ui/FAB';
import { EmptyState } from '../../src/components/ui/EmptyState';

// Helper to format relative date
const formatRelativeDate = (dateString: string | null): string => {
  if (!dateString) return 'No date';

  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Reset times for comparison
  today.setHours(0, 0, 0, 0);
  tomorrow.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  if (date.getTime() === today.getTime()) return 'Today';
  if (date.getTime() === tomorrow.getTime()) return 'Tomorrow';

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Helper to format meeting time
const formatMeetingTime = (dateTimeString: string): string => {
  const date = new Date(dateTimeString);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

// Helper to calculate meeting duration
const calculateDuration = (startStr: string, endStr: string): string => {
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diffMs = end.getTime() - start.getTime();
  const diffMins = Math.round(diffMs / (1000 * 60));

  if (diffMins < 60) return `${diffMins} min`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
};

export default function DashboardScreen() {
  const { colors, spacing } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: dashboardData, isLoading, isError, refetch, isRefetching } = useDashboard();

  const onRefresh = React.useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  }, [queryClient]);

  // Transform API data to component format
  const stats = dashboardData ? {
    pendingTasks: dashboardData.stats.pending_tasks,
    dueToday: dashboardData.stats.due_today,
    meetingsToday: dashboardData.stats.meetings_today,
    weeklyCompletion: dashboardData.stats.weekly_completion,
  } : {
    pendingTasks: 0,
    dueToday: 0,
    meetingsToday: 0,
    weeklyCompletion: 0,
  };

  const upcomingTasks = dashboardData?.upcoming_tasks.map((task) => ({
    id: task.id,
    title: task.title,
    priority: task.priority,
    dueDate: formatRelativeDate(task.due_date),
  })) || [];

  const todaysMeetings = dashboardData?.todays_meetings.map((meeting) => ({
    id: meeting.id,
    title: meeting.title,
    time: formatMeetingTime(meeting.datetime_start),
    duration: calculateDuration(meeting.datetime_start, meeting.datetime_end),
  })) || [];

  const aiBriefing = dashboardData?.ai_briefing?.summary ||
    "Loading your daily briefing...";

  // Get user's first name for greeting
  const userName = user?.name?.split(' ')[0] || 'there';

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading your dashboard...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <EmptyState
          icon="AlertCircle"
          title="Unable to load dashboard"
          description="We couldn't load your data. Please check your connection and try again."
          actionLabel="Retry"
          onAction={onRefresh}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <GreetingHeader userName={userName} />

        <View style={styles.section}>
          <AIBriefingCard summary={aiBriefing} />
        </View>

        <View style={styles.section}>
          <QuickStatsRow stats={stats} />
        </View>

        {upcomingTasks.length > 0 && (
          <View style={styles.section}>
            <TaskPreviewList tasks={upcomingTasks} />
          </View>
        )}

        {todaysMeetings.length > 0 && (
          <View style={styles.section}>
            <MeetingPreviewList meetings={todaysMeetings} />
          </View>
        )}

        {upcomingTasks.length === 0 && todaysMeetings.length === 0 && (
          <View style={styles.section}>
            <EmptyState
              icon="CheckCircle"
              title="You're all caught up!"
              description="No tasks or meetings for today. Enjoy your free time or add something new."
            />
          </View>
        )}

        {/* Spacer for FAB */}
        <View style={{ height: 80 }} />
      </ScrollView>

      <FAB onPress={() => console.log('Add task')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  section: {
    marginBottom: 16,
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
