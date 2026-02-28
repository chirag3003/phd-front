import { z } from "zod";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const LifecyclePhaseSchema = z.enum([
  "Course Work",
  "Research (RAC)",
  "Progress Loop",
  "Thesis Submission",
  "Defense",
]);

export const StatusColorSchema = z.enum(["red", "green", "gray", "yellow"]);

export const GenderSchema = z.enum(["Male", "Female", "Other"]);

export const CasteSchema = z.enum(["General", "OBC", "SC", "ST", "Other"]);

// ---------------------------------------------------------------------------
// Student
// ---------------------------------------------------------------------------

export const StudentSchema = z.object({
  id: z.string(),
  fullName: z.string().min(1, "Full name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  batchYear: z.number().int().min(2000).max(2100),
  department: z.string().min(1, "Department is required"),
  currentPhase: LifecyclePhaseSchema,
  detailedStatus: z.string(),
  statusColor: StatusColorSchema,
  lastActivityDate: z.string(), // ISO date string
  // Extended profile fields (all optional — may not be filled at registration)
  dateOfBirth: z.string().optional(), // ISO date string e.g. "1995-04-12"
  admissionDate: z.string().optional(), // ISO date string e.g. "2024-07-01"
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  contactNumber: z.string().optional(),
  caste: CasteSchema.optional(),
  major: z.string().optional(), // Research specialization
  gender: GenderSchema.optional(),
  supervisorId: z.string().optional(), // FK → Supervisor.id
});

export const ScholarProfileFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  registrationNumber: z
    .string()
    .min(3, "Registration number must be at least 3 characters"),
  batchYear: z
    .number()
    .int()
    .min(2000, "Batch year must be 2000 or later")
    .max(2100, "Batch year must be 2100 or earlier"),
  department: z.string().min(2, "Department must be at least 2 characters"),
  // Extended fields — optional in the form
  dateOfBirth: z.string().optional(),
  admissionDate: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  contactNumber: z.string().optional(),
  caste: CasteSchema.optional(),
  major: z.string().optional(),
  gender: GenderSchema.optional(),
  supervisorId: z.string().optional(),
});

// Keep the old name as an alias so existing imports don't break
export const NewScholarFormSchema = ScholarProfileFormSchema;

// ---------------------------------------------------------------------------
// Inferred TypeScript Types
// ---------------------------------------------------------------------------

export type LifecyclePhase = z.infer<typeof LifecyclePhaseSchema>;
export type StatusColor = z.infer<typeof StatusColorSchema>;
export type Gender = z.infer<typeof GenderSchema>;
export type Caste = z.infer<typeof CasteSchema>;
export type Student = z.infer<typeof StudentSchema>;
export type ScholarProfileForm = z.infer<typeof ScholarProfileFormSchema>;
export type NewScholarForm = z.infer<typeof NewScholarFormSchema>;

// ---------------------------------------------------------------------------
// Phase color + label helpers (UI logic co-located with types)
// ---------------------------------------------------------------------------

export const PHASE_CONFIG: Record<
  LifecyclePhase,
  { label: string; color: string; badgeClass: string }
> = {
  "Course Work": {
    label: "Course Work",
    color: "blue",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  "Research (RAC)": {
    label: "Research (RAC)",
    color: "purple",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  "Progress Loop": {
    label: "Progress Loop",
    color: "orange",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
  },
  "Thesis Submission": {
    label: "Thesis Submission",
    color: "amber",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  Defense: {
    label: "Defense",
    color: "green",
    badgeClass: "bg-green-100 text-green-800 border-green-200",
  },
};

export const STATUS_COLOR_CONFIG: Record<
  StatusColor,
  { dotClass: string; textClass: string; rowClass: string }
> = {
  red: {
    dotClass: "bg-red-500",
    textClass: "text-red-700",
    rowClass: "hover:bg-red-50/30",
  },
  green: {
    dotClass: "bg-green-500",
    textClass: "text-green-700",
    rowClass: "hover:bg-green-50/30",
  },
  yellow: {
    dotClass: "bg-yellow-500",
    textClass: "text-yellow-700",
    rowClass: "hover:bg-yellow-50/30",
  },
  gray: {
    dotClass: "bg-gray-400",
    textClass: "text-gray-600",
    rowClass: "hover:bg-gray-50/50",
  },
};
