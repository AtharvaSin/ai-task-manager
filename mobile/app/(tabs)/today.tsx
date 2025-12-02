import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react-native';
import { useTheme } from '../../src/theme';
import { ScreenHeader } from '../../src/components/ui/ScreenHeader';
import { TimeBlockCard } from '../../src/components/planner/TimeBlockCard';
import { IconButton } from '../../src/components/ui/IconButton';

export default function TodayScreen() {
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);

  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Mock schedule data
  const schedule = [
    { id: '1', time: '09:00', title: 'Deep Work: Quarterly Report', duration: '90 min', type: 'focus' as const },
    { id: '2', time: '10:30', title: 'Break', duration: '15 min', type: 'break' as const },
    { id: '3', time: '10:45', title: 'Team Standup', duration: '30 min', type: 'meeting' as const },
    { id: '4', time: '11:15', title: 'Email & Messages', duration: '30 min', type: 'admin' as const },
    { id: '5', time: '11:45', title: 'Lunch Break', duration: '60 min', type: 'break' as const },
    { id: '6', time: '12:45', title: 'Call Mom', duration: '15 min', type: 'task' as const },
    { id: '7', time: '13:00', title: 'Code Review', duration: '45 min', type: 'focus' as const },
    { id: '8', time: '14:00', title: 'Design Review', duration: '60 min', type: 'meeting' as const },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Regenerate schedule
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader
        title="Today"
        rightAction={
          <IconButton
            icon={<RotateCcw size={20} color={colors.primary} />}
            onPress={() => console.log('Regenerate')}
          />
        }
      />

      <View style={[styles.dateNavigator, { borderBottomColor: colors.border }]}>
        <IconButton
          icon={<ChevronLeft size={24} color={colors.foreground} />}
          onPress={() => console.log('Previous day')}
        />
        <View style={styles.dateContainer}>
          <Text style={[styles.dateText, { color: colors.foreground }]}>
            {formattedDate}
          </Text>
          <Text style={[styles.todayLabel, { color: colors.primary }]}>
            Today
          </Text>
        </View>
        <IconButton
          icon={<ChevronRight size={24} color={colors.foreground} />}
          onPress={() => console.log('Next day')}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <View style={[styles.aiHeader, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.aiHeaderText, { color: colors.accent }]}>
            AI-Optimized Schedule
          </Text>
        </View>

        <View style={styles.timeline}>
          {schedule.map((block) => (
            <TimeBlockCard key={block.id} block={block} />
          ))}
        </View>

        {/* Spacer */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dateNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  dateContainer: {
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
  },
  todayLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  aiHeader: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 8,
  },
  aiHeaderText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeline: {
    paddingTop: 8,
  },
});
