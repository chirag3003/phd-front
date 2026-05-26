import { z } from "zod";

// ---------------------------------------------------------------------------
// Supervisor
// ---------------------------------------------------------------------------

export const SupervisorSchema = z.object({
  _id: z.string(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  interestArea: z.array(z.string()),
  websiteLink: z.string().url("Invalid URL").optional().or(z.literal("")),
  phoneNumber: z.string(),
  profilePicture: z.string().optional().nullable(),
  department: z.string(),
  designation: z.string().optional(),
});

export const CreateSupervisorInputSchema = SupervisorSchema.omit({ _id: true });
export const UpdateSupervisorInputSchema = CreateSupervisorInputSchema.partial();

export type Supervisor = z.infer<typeof SupervisorSchema>;
export type CreateSupervisorInput = z.infer<typeof CreateSupervisorInputSchema>;
export type UpdateSupervisorInput = z.infer<typeof UpdateSupervisorInputSchema>;

