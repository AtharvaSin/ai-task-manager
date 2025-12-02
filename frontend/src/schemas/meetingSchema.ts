import { z } from "zod";

export const meetingCreateSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters"),
  datetime_start: z.string().min(1, "Start time is required"),
  datetime_end: z.string().nullable().optional(),
  location: z.string().max(500, "Location too long").nullable().optional(),
  notes: z.string().max(5000, "Notes too long").nullable().optional(),
});

export const meetingUpdateSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters")
    .optional(),
  datetime_start: z.string().optional(),
  datetime_end: z.string().nullable().optional(),
  location: z.string().max(500, "Location too long").nullable().optional(),
  notes: z.string().max(5000, "Notes too long").nullable().optional(),
});

export type MeetingCreateFormData = z.infer<typeof meetingCreateSchema>;
export type MeetingUpdateFormData = z.infer<typeof meetingUpdateSchema>;
