import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingService, Meeting, CreateMeetingInput, UpdateMeetingInput } from '../services/meetingService';

// Query keys
export const meetingKeys = {
  all: ['meetings'] as const,
  lists: () => [...meetingKeys.all, 'list'] as const,
  list: (filters: { date?: string }) => [...meetingKeys.lists(), filters] as const,
  details: () => [...meetingKeys.all, 'detail'] as const,
  detail: (id: string) => [...meetingKeys.details(), id] as const,
};

// Get all meetings
export function useMeetings() {
  return useQuery({
    queryKey: meetingKeys.lists(),
    queryFn: () => meetingService.getMeetings(),
  });
}

// Get meetings for a specific date
export function useMeetingsForDate(date: string) {
  return useQuery({
    queryKey: meetingKeys.list({ date }),
    queryFn: () => meetingService.getMeetingsForDate(date),
    enabled: !!date,
  });
}

// Get single meeting
export function useMeeting(id: string) {
  return useQuery({
    queryKey: meetingKeys.detail(id),
    queryFn: () => meetingService.getMeeting(id),
    enabled: !!id,
  });
}

// Create meeting mutation
export function useCreateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMeetingInput) => meetingService.createMeeting(data),
    onSuccess: (newMeeting) => {
      // Invalidate and refetch meetings list
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });

      // Add to cache
      queryClient.setQueryData(meetingKeys.detail(newMeeting.id), newMeeting);
    },
  });
}

// Update meeting mutation
export function useUpdateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMeetingInput }) =>
      meetingService.updateMeeting(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: meetingKeys.detail(id) });

      // Snapshot previous value
      const previousMeeting = queryClient.getQueryData<Meeting>(meetingKeys.detail(id));

      // Optimistically update
      if (previousMeeting) {
        queryClient.setQueryData(meetingKeys.detail(id), {
          ...previousMeeting,
          ...data,
        });
      }

      return { previousMeeting };
    },
    onError: (_err, { id }, context) => {
      // Rollback on error
      if (context?.previousMeeting) {
        queryClient.setQueryData(meetingKeys.detail(id), context.previousMeeting);
      }
    },
    onSettled: (_data, _error, { id }) => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: meetingKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
    },
  });
}

// Delete meeting mutation
export function useDeleteMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => meetingService.deleteMeeting(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: meetingKeys.lists() });

      // Snapshot previous meetings
      const previousMeetings = queryClient.getQueryData<Meeting[]>(meetingKeys.lists());

      // Optimistically remove from list
      if (previousMeetings) {
        queryClient.setQueryData(
          meetingKeys.lists(),
          previousMeetings.filter((meeting) => meeting.id !== id)
        );
      }

      return { previousMeetings };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      if (context?.previousMeetings) {
        queryClient.setQueryData(meetingKeys.lists(), context.previousMeetings);
      }
    },
    onSettled: () => {
      // Refetch meetings list
      queryClient.invalidateQueries({ queryKey: meetingKeys.lists() });
    },
  });
}
