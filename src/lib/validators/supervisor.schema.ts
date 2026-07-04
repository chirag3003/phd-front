import { z } from "zod";

export const DesignationSchema = z.enum([
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Lecturer",
]);

const supervisorBaseSchema = z
  .object({
    _id: z.string().optional(),
    id: z.string().optional(),
    name: z.string().min(1).max(50),
    email: z.string().email(),
    interestArea: z.array(z.string()).optional(),
    areasOfInterest: z.string().optional(),
    websiteLink: z.string().url().optional().nullable(),
    website: z.string().url().optional().nullable(),
    phoneNumber: z.string().optional(),
    contactNumber: z.string().optional(),
    profilePicture: z.string().url().optional().nullable(),
    department: z.string().optional(),
    designation: DesignationSchema.optional(),
    assignedStudents: z.array(z.string()).optional(),
  })
  .passthrough();

export const SupervisorSchema = supervisorBaseSchema.transform((supervisor) => ({
  ...supervisor,
  _id: supervisor._id ?? supervisor.id ?? "",
  id: supervisor.id ?? supervisor._id ?? "",
  interestArea:
    supervisor.interestArea ??
    (supervisor.areasOfInterest
      ? supervisor.areasOfInterest.split(",").map((item) => item.trim()).filter(Boolean)
      : []),
  areasOfInterest:
    supervisor.areasOfInterest ?? supervisor.interestArea?.join(", ") ?? "",
  websiteLink: supervisor.websiteLink ?? supervisor.website ?? null,
  website: supervisor.website ?? supervisor.websiteLink ?? null,
  phoneNumber: supervisor.phoneNumber ?? supervisor.contactNumber ?? "",
  contactNumber: supervisor.contactNumber ?? supervisor.phoneNumber ?? "",
  assignedStudents: supervisor.assignedStudents ?? [],
  department: supervisor.department ?? "",
}));

const backendCreateSupervisorSchema = z.object({
  name: z.string().min(1).max(50),
  email: z.string().email(),
  websiteLink: z.string().url().min(1),
  designation: DesignationSchema.optional(),
  department: z.string().min(1),
  interestArea: z.array(z.string().min(1)).min(1),
  phoneNumber: z.string().regex(/^\d{10}$/),
  profilePicture: z.string().url().optional(),
});

export const CreateSupervisorInputSchema = backendCreateSupervisorSchema;
export const UpdateSupervisorInputSchema = backendCreateSupervisorSchema.partial();

export type Supervisor = z.infer<typeof SupervisorSchema>;
export type CreateSupervisorInput = z.infer<typeof CreateSupervisorInputSchema>;
export type UpdateSupervisorInput = z.infer<typeof UpdateSupervisorInputSchema>;
