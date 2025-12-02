import { z } from "zod";

export const journalCreateSchema = z.object({
  content: z
    .string()
    .min(1, "Content is required")
    .max(50000, "Content too long"),
  manual_mood_emoji: z
    .string()
    .min(1, "Please select your mood"),
  manual_mood_score: z
    .number()
    .min(1, "Invalid mood score")
    .max(10, "Invalid mood score"),
});

export const journalUpdateSchema = z.object({
  content: z
    .string()
    .min(1, "Content is required")
    .max(50000, "Content too long")
    .optional(),
  manual_mood_emoji: z
    .string()
    .optional()
    .nullable(),
  manual_mood_score: z
    .number()
    .min(1)
    .max(10)
    .optional()
    .nullable(),
});

export type JournalCreateFormData = z.infer<typeof journalCreateSchema>;
export type JournalUpdateFormData = z.infer<typeof journalUpdateSchema>;

// Journal writing prompts for inspiration
export const journalPrompts = [
  "What's on your mind today?",
  "What did you accomplish today?",
  "What are you grateful for?",
  "What challenges did you face?",
  "What did you learn today?",
  "How are you feeling right now?",
  "What's one thing you want to remember about today?",
  "What's something that made you smile?",
  "What are your goals for tomorrow?",
  "Reflect on a recent decision you made.",
];

export function getRandomPrompt(): string {
  return journalPrompts[Math.floor(Math.random() * journalPrompts.length)];
}
