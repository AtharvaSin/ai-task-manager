import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Sparkles, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { Card } from '../ui/Card';

interface AIBriefingCardProps {
  summary: string;
}

export const AIBriefingCard: React.FC<AIBriefingCardProps> = ({ summary }) => {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push('/(tabs)/today')}
    >
      <View
        style={[
          styles.gradientBorder,
          {
            borderRadius: borderRadius.lg + 2,
            backgroundColor: colors.accent,
          },
        ]}
      >
        <View
          style={[
            styles.content,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.lg,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Sparkles size={18} color={colors.accent} />
              <Text style={[styles.title, { color: colors.foreground }]}>
                AI Daily Briefing
              </Text>
            </View>
          </View>
          <Text style={[styles.summary, { color: colors.foreground }]}>
            {summary}
          </Text>
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.primary }]}>
              View Daily Plan
            </Text>
            <ChevronRight size={16} color={colors.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gradientBorder: {
    padding: 2,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  summary: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
