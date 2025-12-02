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
  Clock,
  MapPin,
  FileText,
  Trash2,
  Edit3,
  Save,
  X,
} from 'lucide-react-native';
import { useTheme } from '../../src/theme';
import { useMeeting, useUpdateMeeting, useDeleteMeeting, toast } from '../../src/hooks';
import { IconButton } from '../../src/components/ui/IconButton';
import { PrimaryButton } from '../../src/components/ui/PrimaryButton';
import { SecondaryButton } from '../../src/components/ui/SecondaryButton';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';

export default function MeetingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, borderRadius } = useTheme();

  const { data: meeting, isLoading, isError, refetch } = useMeeting(id || '');
  const updateMeetingMutation = useUpdateMeeting();
  const deleteMeetingMutation = useDeleteMeeting();

  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [editedLocation, setEditedLocation] = useState('');
  const [editedNotes, setEditedNotes] = useState('');

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  const formatTime = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }, []);

  const formatDuration = useCallback((startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));

    if (diffMins < 60) return `${diffMins} minutes`;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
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
    if (!meeting) return;
    setEditedTitle(meeting.title);
    setEditedDescription(meeting.description || '');
    setEditedLocation(meeting.location || '');
    setEditedNotes(meeting.notes || '');
    setIsEditing(true);
  }, [meeting]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!meeting || !editedTitle.trim()) return;

    try {
      await updateMeetingMutation.mutateAsync({
        id: meeting.id,
        data: {
          title: editedTitle.trim(),
          description: editedDescription.trim() || undefined,
          location: editedLocation.trim() || undefined,
          notes: editedNotes.trim() || undefined,
        },
      });
      toast.success('Meeting updated', 'Changes have been saved');
      setIsEditing(false);
    } catch (error) {
      toast.error('Update failed', 'Could not save changes');
    }
  }, [meeting, editedTitle, editedDescription, editedLocation, editedNotes, updateMeetingMutation]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Meeting', 'Are you sure you want to delete this meeting?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!meeting) return;
          try {
            await deleteMeetingMutation.mutateAsync(meeting.id);
            toast.success('Meeting deleted', 'Meeting has been removed');
            router.back();
          } catch (error) {
            toast.error('Delete failed', 'Could not delete the meeting');
          }
        },
      },
    ]);
  }, [meeting, deleteMeetingMutation, router]);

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

  if (isError || !meeting) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.header}>
          <IconButton icon="ArrowLeft" onPress={() => router.back()} />
        </View>
        <EmptyState
          icon="AlertCircle"
          title="Meeting not found"
          description="This meeting may have been deleted or doesn't exist."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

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
              placeholder="Meeting title"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
          ) : (
            <Text style={[styles.title, { color: colors.foreground }]}>{meeting.title}</Text>
          )}
        </View>

        {/* Time & Date */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Calendar size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Date</Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              {formatDate(meeting.datetime_start)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Clock size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Time</Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              {formatTime(meeting.datetime_start)} - {formatTime(meeting.datetime_end)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Clock size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Duration</Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>
              {formatDuration(meeting.datetime_start, meeting.datetime_end)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <MapPin size={18} color={colors.mutedForeground} />
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Location</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={[
                  styles.inlineInput,
                  {
                    color: colors.foreground,
                    backgroundColor: colors.muted,
                    borderRadius: borderRadius.sm,
                  },
                ]}
                value={editedLocation}
                onChangeText={setEditedLocation}
                placeholder="Add location"
                placeholderTextColor={colors.mutedForeground}
              />
            ) : (
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {meeting.location || 'No location set'}
              </Text>
            )}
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
              numberOfLines={3}
            />
          ) : (
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {meeting.description || 'No description added'}
            </Text>
          )}
        </Card>

        {/* Notes */}
        <Card style={styles.notesCard}>
          <View style={styles.sectionHeader}>
            <FileText size={18} color={colors.mutedForeground} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Meeting Notes</Text>
          </View>
          {isEditing ? (
            <TextInput
              style={[
                styles.notesInput,
                {
                  color: colors.foreground,
                  backgroundColor: colors.muted,
                  borderRadius: borderRadius.md,
                },
              ]}
              value={editedNotes}
              onChangeText={setEditedNotes}
              placeholder="Add notes..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={6}
            />
          ) : (
            <Text style={[styles.notes, { color: colors.mutedForeground }]}>
              {meeting.notes || 'No notes added'}
            </Text>
          )}
        </Card>

        {/* Timestamps */}
        <Card style={styles.timestampCard}>
          <View style={styles.timestampRow}>
            <Text style={[styles.timestampLabel, { color: colors.mutedForeground }]}>Created</Text>
            <Text style={[styles.timestampValue, { color: colors.foreground }]}>
              {formatDateTime(meeting.created_at)}
            </Text>
          </View>
          <View style={styles.timestampRow}>
            <Text style={[styles.timestampLabel, { color: colors.mutedForeground }]}>
              Last Updated
            </Text>
            <Text style={[styles.timestampValue, { color: colors.foreground }]}>
              {formatDateTime(meeting.updated_at)}
            </Text>
          </View>
        </Card>

        {/* Delete Action */}
        {!isEditing && (
          <View style={styles.actionsContainer}>
            <SecondaryButton title="Delete Meeting" onPress={handleDelete} />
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
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  titleInput: {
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
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  inlineInput: {
    fontSize: 14,
    padding: 8,
    minWidth: 150,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  descriptionCard: {
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  descriptionInput: {
    fontSize: 15,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  notesCard: {
    padding: 16,
    marginBottom: 16,
  },
  notes: {
    fontSize: 15,
    lineHeight: 22,
  },
  notesInput: {
    fontSize: 15,
    padding: 12,
    minHeight: 120,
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
