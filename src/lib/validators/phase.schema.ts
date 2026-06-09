import { z } from "zod";

export const PhaseStatusSchema = z.enum(["pending", "approved", "rejected"]);

// Phase 1
export const CreatePhase1InputSchema = z.object({
  scholarId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid Scholar ID"),
  markSheetURL: z.string().url("Valid Mark Sheet URL is required"),
  status: PhaseStatusSchema.optional().default("pending"),
  submissionDate: z.string().or(z.date()),
});

export const Phase1Schema = CreatePhase1InputSchema.extend({
  _id: z.string(),
});

// Phase 2
export const CreatePhase2InputSchema = z.object({
  scholarId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid Scholar ID"),
  committeeMembers: z.array(z.string().min(1)).min(1, "At least one committee member is required"),
  researchTitle: z.string().min(1, "Research title is required"),
  approvalLetterURL: z.string().url("Valid Approval Letter URL is required"),
  racDate: z.string().or(z.date()),
  status: PhaseStatusSchema.optional().default("pending"),
});

export const Phase2Schema = CreatePhase2InputSchema.extend({
  _id: z.string(),
});

// Phase 3
export const CreatePhase3InputSchema = z.object({
  scholarId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid Scholar ID"),
  progressReportURL: z.string().url("Valid Progress Report URL is required"),
  seminarNo: z.number().int().min(1).max(6),
  status: z.enum(["approved", "rejected"]).optional(),
});

export const Phase3Schema = CreatePhase3InputSchema.extend({
  _id: z.string(),
});

// Phase 4
const StepSchema = z.object({
  progressReportURL: z.string().url("Valid Progress Report URL is required"),
  panelMembers: z.array(z.string().min(1)).optional(),
});

export const CreatePhase4InputSchema = z.object({
  scholarId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid Scholar ID"),
  stepA: StepSchema.optional(),
  stepB: StepSchema.optional(),
  stepC: StepSchema.optional(),
  stepD: z.object({
    markDegreeAwarded: z.boolean().optional(),
  }).optional(),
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
