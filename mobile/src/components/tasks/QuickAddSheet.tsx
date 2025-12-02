import React, { forwardRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput as RNTextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Flag, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme';
import { useCreateTask } from '../../hooks/useTasks';
import { toast } from '../../hooks/useToast';
import { PrimaryButton } from '../ui/PrimaryButton';

// Validation schema
const quickAddSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200, 'Title too long'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  due_date: z.string().nullable().default(null),
});

type QuickAddFormData = z.infer<typeof quickAddSchema>;

interface QuickAddSheetProps {
  onClose: () => void;
}

export interface QuickAddSheetRef {
  expand: () => void;
  close: () => void;
}

const PRIORITIES = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f97316' },
  { value: 'high', label: 'High', color: '#ef4444' },
  { value: 'urgent', label: 'Urgent', color: '#dc2626' },
] as const;

export const QuickAddSheet = forwardRef<BottomSheet, QuickAddSheetProps>(
  ({ onClose }, ref) => {
    const { colors, borderRadius, getShadow } = useTheme();
    const createTaskMutation = useCreateTask();

    const snapPoints = useMemo(() => ['50%', '70%'], []);

    const {
      control,
      handleSubmit,
      reset,
      watch,
      setValue,
      formState: { errors, isSubmitting },
    } = useForm<QuickAddFormData>({
      resolver: zodResolver(quickAddSchema),
      defaultValues: {
        title: '',
        priority: 'medium',
        due_date: null,
      },
    });

    const selectedPriority = watch('priority');

    const onSubmit = useCallback(
      async (data: QuickAddFormData) => {
        try {
          await createTaskMutation.mutateAsync({
            title: data.title,
            priority: data.priority,
            due_date: data.due_date,
            status: 'todo',
          });

          toast.success('Task created', `"${data.title}" has been added`);
          reset();
          onClose();
        } catch (error) {
          toast.error('Failed to create task', 'Please try again');
          console.error('Failed to create task:', error);
        }
      },
      [createTaskMutation, reset, onClose]
    );

    const handleQuickDate = useCallback(
      (option: 'today' | 'tomorrow' | 'next_week') => {
        const date = new Date();
        switch (option) {
          case 'today':
            break;
          case 'tomorrow':
            date.setDate(date.getDate() + 1);
            break;
          case 'next_week':
            date.setDate(date.getDate() + 7);
            break;
        }
        setValue('due_date', date.toISOString());
        Haptics.selectionAsync();
      },
      [setValue]
    );

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    const handleSheetChanges = useCallback(
      (index: number) => {
        if (index === -1) {
          reset();
          onClose();
        }
      },
      [reset, onClose]
    );

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        backgroundStyle={{
          backgroundColor: colors.card,
          borderRadius: borderRadius.xl,
        }}
        handleIndicatorStyle={{ backgroundColor: colors.muted, width: 40 }}
      >
        <BottomSheetView style={styles.contentContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Quick Add Task</Text>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={24} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* Task Title Input */}
          <View style={styles.inputContainer}>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <RNTextInput
                  style={[
                    styles.titleInput,
                    {
                      color: colors.foreground,
                      backgroundColor: colors.muted,
                      borderRadius: borderRadius.md,
                      borderColor: errors.title ? colors.destructive : colors.border,
                    },
                  ]}
                  placeholder="What do you need to do?"
                  placeholderTextColor={colors.mutedForeground}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoFocus
                  multiline
                  maxLength={200}
                />
              )}
            />
            {errors.title && (
              <Text style={[styles.errorText, { color: colors.destructive }]}>
                {errors.title.message}
              </Text>
            )}
          </View>

          {/* Priority Selection */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Flag size={18} color={colors.mutedForeground} />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Priority</Text>
            </View>
            <View style={styles.priorityContainer}>
              {PRIORITIES.map((priority) => (
                <TouchableOpacity
                  key={priority.value}
                  style={[
                    styles.priorityChip,
                    {
                      backgroundColor:
                        selectedPriority === priority.value ? priority.color : colors.muted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => {
                    setValue('priority', priority.value);
                    Haptics.selectionAsync();
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      {
                        color:
                          selectedPriority === priority.value ? '#fff' : colors.mutedForeground,
                      },
                    ]}
                  >
                    {priority.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quick Date Selection */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Calendar size={18} color={colors.mutedForeground} />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Due Date</Text>
            </View>
            <View style={styles.dateContainer}>
              {[
                { id: 'today', label: 'Today' },
                { id: 'tomorrow', label: 'Tomorrow' },
                { id: 'next_week', label: 'Next Week' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.dateChip,
                    {
                      backgroundColor: colors.muted,
                      borderRadius: borderRadius.md,
                    },
                  ]}
                  onPress={() => handleQuickDate(option.id as 'today' | 'tomorrow' | 'next_week')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.dateText, { color: colors.foreground }]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.buttonContainer}>
            <PrimaryButton
              title={createTaskMutation.isPending ? 'Adding...' : 'Add Task'}
              onPress={handleSubmit(onSubmit)}
              disabled={createTaskMutation.isPending}
            />
          </View>
        </BottomSheetView>
      </BottomSheet>
    );
  }
);

QuickAddSheet.displayName = 'QuickAddSheet';

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 20,
  },
  titleInput: {
    fontSize: 16,
    padding: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  priorityText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dateChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 'auto',
    marginBottom: 20,
  },
});
