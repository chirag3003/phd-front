import { z } from "zod";

const backendToUiPhase: Record<BackendPhase, LifecyclePhase> = {
  "Phase 1": "Course Work",
  "Phase 2": "Research (RAC)",
  "Phase 3": "Progress Loop",
  "Phase 4": "Defense",
};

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

export type LifecyclePhase = z.infer<typeof LifecyclePhaseSchema>;

type BackendPhase = "Phase 1" | "Phase 2" | "Phase 3" | "Phase 4";

export const StatusColorSchema = z.enum(["red", "green", "gray", "yellow"]);
export type StatusColor = z.infer<typeof StatusColorSchema>;

export const GenderSchema = z.enum(["Male", "Female", "Other"]);
export type Gender = z.infer<typeof GenderSchema>;

export const CasteSchema = z.enum(["General", "SC", "ST", "OBC", "EWS", "Other"]);
export type Caste = z.infer<typeof CasteSchema>;

const studentBaseSchema = z
  .object({
    _id: z.string().optional(),
    id: z.string().optional(),
    name: z.string().optional(),
    fullName: z.string().optional(),
    prn: z.string().optional(),
    registrationNumber: z.string().optional(),
    batchYear: z.number().int().min(2000).max(2100),
    department: z.string().min(1),
    courseProgress: z.enum(["Phase 1", "Phase 2", "Phase 3", "Phase 4"]).optional(),
    currentPhase: LifecyclePhaseSchema.optional(),
    dateOfBirth: z.string().or(z.date()).optional(),
    admissionDate: z.string().or(z.date()).optional(),
    email: z.string().email().optional(),
    phoneNumber: z.string().optional(),
    contactNumber: z.string().optional(),
    category: CasteSchema.optional(),
    caste: CasteSchema.optional(),
    specialization: z.string().optional(),
    major: z.string().optional(),
    gender: GenderSchema.optional(),
    supervisorId: z.any().optional(),
    profilePicture: z.string().url().optional(),
    detailedStatus: z.string().optional(),
    statusColor: StatusColorSchema.optional(),
    lastActivityDate: z.string().optional(),
  })
  .passthrough();

export const StudentSchema = studentBaseSchema.transform((student) => {
  const backendPhase = student.courseProgress as BackendPhase | undefined;
  const currentPhase =
    student.currentPhase ??
    (backendPhase ? backendToUiPhase[backendPhase] : "Course Work");

  const rawSupervisor = student.supervisorId;
  const isPopulated =
    rawSupervisor && typeof rawSupervisor === "object" && rawSupervisor._id;

  return {
    ...student,
    _id: student._id ?? student.id ?? "",
    id: student.id ?? student._id ?? "",
    name: student.name ?? student.fullName ?? "",
    fullName: student.fullName ?? student.name ?? "",
    prn: student.prn ?? student.registrationNumber ?? "",
    registrationNumber: student.registrationNumber ?? student.prn ?? "",
    courseProgress: student.courseProgress,
    currentPhase,
    email: student.email,
    phoneNumber: student.phoneNumber ?? student.contactNumber,
    contactNumber: student.contactNumber ?? student.phoneNumber,
    category: student.category ?? student.caste,
    caste: student.caste ?? student.category,
    specialization: student.specialization ?? student.major,
    major: student.major ?? student.specialization,
    statusColor: student.statusColor ?? "gray",
    detailedStatus: student.detailedStatus ?? "Status not available",
    lastActivityDate: student.lastActivityDate ?? "",
    supervisorId: isPopulated ? rawSupervisor._id : (rawSupervisor ?? undefined),
    supervisor: isPopulated ? rawSupervisor : undefined,
    profilePicture: student.profilePicture,
    dateOfBirth: student.dateOfBirth,
    admissionDate: student.admissionDate,
    gender: student.gender,
    batchYear: student.batchYear,
    department: student.department,
  };
});

const backendCreateScholarSchema = z.object({
  name: z.string().min(1).max(50),
  profilePicture: z.string().url().optional(),
  prn: z.string().min(1),
  email: z.string().email(),
  gender: GenderSchema,
  dateOfBirth: z.string(),
  category: z.enum(["General", "SC", "ST", "OBC", "EWS"]),
  admissionDate: z.string(),
  batchYear: z.number().int().min(2000).max(2100),
  specialization: z.string().min(1),
  department: z.string().min(1),
  phoneNumber: z.string().regex(/^\d{10}$/),
  courseProgress: z.enum(["Phase 1", "Phase 2", "Phase 3", "Phase 4"]).optional(),
  supervisorId: z.string().optional(),
});

export const CreateScholarInputSchema = backendCreateScholarSchema;
export const UpdateScholarInputSchema = backendCreateScholarSchema.partial();

export const NewScholarFormSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  batchYear: z.number().int().min(2000).max(2100),
  department: z.string().min(1, "Department is required"),
});

export const ScholarProfileFormSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  batchYear: z.number().int().min(2000).max(2100),
  department: z.string().min(1, "Department is required"),
  dateOfBirth: z.string().optional(),
  admissionDate: z.string().optional(),
  email: z.string().email().optional(),
  contactNumber: z.string().optional(),
  caste: CasteSchema.optional(),
  major: z.string().optional(),
  gender: GenderSchema.optional(),
});

export type Student = z.infer<typeof StudentSchema>;
export type CreateScholarInput = z.infer<typeof CreateScholarInputSchema>;
export type UpdateScholarInput = z.infer<typeof UpdateScholarInputSchema>;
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
