import { z } from "zod";

export const PhaseStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const BasePhaseSchema = z.object({
  _id: z.string().optional(),
  scholarId: z.string(),
  status: PhaseStatusSchema.optional().default("pending"),
  submissionDate: z.string().or(z.date()),
});

// Phase 1 specific
export const CreatePhase1InputSchema = BasePhaseSchema.extend({
  markSheetURL: z.string().url("Valid Mark Sheet URL is required"),
});

export const Phase1Schema = CreatePhase1InputSchema.extend({
  _id: z.string(),
});

// Phase 2 specific
export const CreatePhase2InputSchema = BasePhaseSchema.extend({
  synopsisURL: z.string().url("Valid Synopsis URL is required"),
  presentationURL: z.string().url().optional(),
});

export const Phase2Schema = CreatePhase2InputSchema.extend({
  _id: z.string(),
});

// Phase 3 specific
export const CreatePhase3InputSchema = BasePhaseSchema.extend({
  reportURL: z.string().url("Valid Report URL is required"),
});

export const Phase3Schema = CreatePhase3InputSchema.extend({
  _id: z.string(),
});

// Phase 4 specific
export const CreatePhase4InputSchema = BasePhaseSchema.extend({
  thesisURL: z.string().url("Valid Thesis URL is required"),
});

export const Phase4Schema = CreatePhase4InputSchema.extend({
  _id: z.string(),
});

export type CreatePhase1Input = z.infer<typeof CreatePhase1InputSchema>;
export type Phase1 = z.infer<typeof Phase1Schema>;
export type CreatePhase2Input = z.infer<typeof CreatePhase2InputSchema>;
export type Phase2 = z.infer<typeof Phase2Schema>;
export type CreatePhase3Input = z.infer<typeof CreatePhase3InputSchema>;
export type Phase3 = z.infer<typeof Phase3Schema>;
export type CreatePhase4Input = z.infer<typeof CreatePhase4InputSchema>;
export type Phase4 = z.infer<typeof Phase4Schema>;
