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
  _id: z.string(),
  name: z.string().min(1, "Name is required"),
  prn: z.string().min(1, "PRN is required"),
  batchYear: z.number().int().min(2000).max(2100),
  department: z.string().min(1, "Department is required"),
  courseProgress: z.string().optional(),
  dateOfBirth: z.string().or(z.date()).optional(),
  admissionDate: z.string().or(z.date()).optional(),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string(),
  category: z.string().optional(),
  specialization: z.string().optional(),
  gender: GenderSchema.optional(),
  supervisorId: z.any().optional(), // Can be ID or populated object
});

export const CreateScholarInputSchema = StudentSchema.omit({ _id: true });
export const UpdateScholarInputSchema = CreateScholarInputSchema.partial();

export type Student = z.infer<typeof StudentSchema>;
export type CreateScholarInput = z.infer<typeof CreateScholarInputSchema>;
export type UpdateScholarInput = z.infer<typeof UpdateScholarInputSchema>;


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
