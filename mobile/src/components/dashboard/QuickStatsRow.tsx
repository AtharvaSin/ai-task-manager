import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';

interface Stats {
  pendingTasks: number;
  dueToday: number;
  meetingsToday: number;
  weeklyCompletion: number;
}

interface QuickStatsRowProps {
  stats: Stats;
}

interface StatCardProps {
  value: number | string;
  label: string;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ value, label, onPress }) => {
  const { colors, borderRadius, getShadow } = useTheme();
  const shadow = getShadow('sm');

  return (
    <TouchableOpacity
      style={[
        styles.statCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          ...shadow,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.statValue, { color: colors.foreground }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export const QuickStatsRow: React.FC<QuickStatsRowProps> = ({ stats }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <StatCard value={stats.pendingTasks} label="Pending tasks" />
      <StatCard value={stats.dueToday} label="Due today" />
      <StatCard value={stats.meetingsToday} label="Meetings today" />
      <StatCard value={`${stats.weeklyCompletion}%`} label="Done week" />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
    gap: 12,
  },
  statCard: {
    width: 90,
    padding: 12,
    alignItems: 'center',
    marginRight: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
});
