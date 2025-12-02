import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Clock } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Card } from '../ui/Card';

interface Meeting {
  id: string;
  title: string;
  time: string;
  duration: string;
}

interface MeetingPreviewListProps {
  meetings: Meeting[];
}

export const MeetingPreviewList: React.FC<MeetingPreviewListProps> = ({ meetings }) => {
  const { colors } = useTheme();
  const router = useRouter();

  if (meetings.length === 0) {
    return null;
  }

  return (
    <View>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Today's Meetings
        </Text>
        <TouchableOpacity
          onPress={() => console.log('See all meetings')}
          style={styles.seeAllButton}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See All
          </Text>
          <ChevronRight size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Card style={{ padding: 0 }}>
        {meetings.map((meeting, index) => (
          <TouchableOpacity
            key={meeting.id}
            style={[
              styles.meetingItem,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: index < meetings.length - 1 ? 1 : 0,
              },
            ]}
            onPress={() => router.push(`/meeting/${meeting.id}`)}
            activeOpacity={0.7}
          >
            <View style={styles.timeContainer}>
              <Text style={[styles.time, { color: colors.primary }]}>
                {meeting.time}
              </Text>
            </View>
            <Text
              style={[styles.meetingTitle, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {meeting.title}
            </Text>
            <View style={styles.durationContainer}>
              <Clock size={14} color={colors.mutedForeground} />
              <Text style={[styles.duration, { color: colors.mutedForeground }]}>
                {meeting.duration}
              </Text>
            </View>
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
  meetingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  timeContainer: {
    marginRight: 16,
    minWidth: 50,
  },
  time: {
    fontSize: 15,
    fontWeight: '600',
  },
  meetingTitle: {
    flex: 1,
    fontSize: 15,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  duration: {
    fontSize: 13,
    marginLeft: 4,
  },
});
