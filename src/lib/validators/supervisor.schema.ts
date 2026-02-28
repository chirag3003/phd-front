import { z } from "zod";

// ---------------------------------------------------------------------------
// Supervisor
// ---------------------------------------------------------------------------

export const SupervisorSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  areasOfInterest: z.string(),
  website: z.string().url("Invalid URL").nullable(),
  contactNumber: z.string(),
  profilePicture: z.string().optional().nullable(),
  assignedStudents: z.array(z.string()), // array of student IDs
  department: z.string().optional(),
  designation: z.string().optional(), // e.g. "Associate Professor"
});

// ---------------------------------------------------------------------------
// Inferred TypeScript Types
// ---------------------------------------------------------------------------

export type Supervisor = z.infer<typeof SupervisorSchema>;
