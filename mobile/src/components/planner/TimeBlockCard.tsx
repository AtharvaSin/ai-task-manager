import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Clock, Coffee, Calendar, Mail, UtensilsCrossed, CheckSquare, Briefcase } from 'lucide-react-native';
import { useTheme } from '../../theme';

type BlockType = 'focus' | 'meeting' | 'task' | 'break' | 'admin';

interface TimeBlock {
  id: string;
  time: string;
  title: string;
  duration: string;
  type: BlockType;
}

interface TimeBlockCardProps {
  block: TimeBlock;
}

export const TimeBlockCard: React.FC<TimeBlockCardProps> = ({ block }) => {
  const { colors, borderRadius } = useTheme();

  const getBlockConfig = (type: BlockType) => {
    switch (type) {
      case 'focus':
        return {
          icon: <Briefcase size={16} color="#3498DB" />,
          color: '#3498DB',
          bgColor: '#3498DB15',
          label: 'Deep Work',
        };
      case 'meeting':
        return {
          icon: <Calendar size={16} color={colors.accent} />,
          color: colors.accent,
          bgColor: colors.accent + '15',
          label: 'Meeting',
        };
      case 'task':
        return {
          icon: <CheckSquare size={16} color={colors.priorityMedium} />,
          color: colors.priorityMedium,
          bgColor: colors.priorityMedium + '15',
          label: 'Task',
        };
      case 'break':
        return {
          icon: <Coffee size={16} color={colors.mutedForeground} />,
          color: colors.mutedForeground,
          bgColor: colors.muted,
          label: 'Break',
        };
      case 'admin':
        return {
          icon: <Mail size={16} color="#1ABC9C" />,
          color: '#1ABC9C',
          bgColor: '#1ABC9C15',
          label: 'Admin',
        };
      default:
        return {
          icon: <Clock size={16} color={colors.foreground} />,
          color: colors.foreground,
          bgColor: colors.muted,
          label: '',
        };
    }
  };

  const config = getBlockConfig(block.type);

  return (
    <View style={styles.container}>
      <View style={styles.timeColumn}>
        <Text style={[styles.time, { color: colors.mutedForeground }]}>
          {block.time}
        </Text>
        <View style={[styles.timeLine, { backgroundColor: colors.border }]} />
      </View>

      <TouchableOpacity
        style={[
          styles.blockCard,
          {
            backgroundColor: config.bgColor,
            borderLeftColor: config.color,
            borderRadius: borderRadius.md,
          },
        ]}
        activeOpacity={0.7}
      >
        <View style={styles.blockHeader}>
          {config.icon}
          <Text style={[styles.blockTitle, { color: colors.foreground }]}>
            {block.title}
          </Text>
        </View>
        <Text style={[styles.blockInfo, { color: colors.mutedForeground }]}>
          {block.duration}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  timeColumn: {
    width: 60,
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  time: {
    fontSize: 13,
    fontWeight: '500',
  },
  timeLine: {
    width: 1,
    flex: 1,
    marginTop: 8,
    marginRight: -8,
  },
  blockCard: {
    flex: 1,
    padding: 12,
    borderLeftWidth: 3,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  blockTitle: {
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 8,
  },
  blockInfo: {
    fontSize: 13,
    marginLeft: 24,
  },
});
