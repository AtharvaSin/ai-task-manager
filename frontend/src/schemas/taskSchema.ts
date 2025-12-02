import { z } from "zod";

export const taskStatusOptions = ["todo", "in_progress", "completed", "cancelled"] as const;
export const taskPriorityOptions = ["low", "medium", "high", "urgent"] as const;

export const taskCreateSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters"),
  description: z.string().max(2000, "Description too long").nullable().optional(),
  due_date: z.string().nullable().optional(),
  status: z.enum(taskStatusOptions).default("todo"),
  priority: z.enum(taskPriorityOptions).default("medium"),
});

export const taskUpdateSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters")
    .optional(),
  description: z.string().max(2000, "Description too long").nullable().optional(),
  due_date: z.string().nullable().optional(),
  status: z.enum(taskStatusOptions).optional(),
  priority: z.enum(taskPriorityOptions).optional(),
});

export type TaskCreateFormData = z.infer<typeof taskCreateSchema>;
export type TaskUpdateFormData = z.infer<typeof taskUpdateSchema>;
