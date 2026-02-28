import { z } from "zod";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const StepStatusSchema = z.enum(["completed", "active", "locked"]);

export const ActionTypeSchema = z.enum(["upload", "toggle", "form"]);

// ---------------------------------------------------------------------------
// Timeline / Actions
// ---------------------------------------------------------------------------

export const ActionItemSchema = z.object({
  label: z.string(),
  type: ActionTypeSchema,
  isDone: z.boolean(),
});

export const TimelineStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: StepStatusSchema,
  date: z.string().optional(), // Completion date
  actions: z.array(ActionItemSchema).optional(),
});

// ---------------------------------------------------------------------------
// Inferred TypeScript Types
// ---------------------------------------------------------------------------

export type StepStatus = z.infer<typeof StepStatusSchema>;
export type ActionType = z.infer<typeof ActionTypeSchema>;
export type ActionItem = z.infer<typeof ActionItemSchema>;
export type TimelineStep = z.infer<typeof TimelineStepSchema>;
