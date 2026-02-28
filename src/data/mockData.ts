import {
  type Student,
  StudentSchema,
  type Supervisor,
  SupervisorSchema,
} from "@/lib/validators";

const RAW_STUDENTS = [
  {
    id: "1",
    fullName: "Arjun Mehta",
    registrationNumber: "PRN-2024-001",
    batchYear: 2024,
    department: "Computer Science",
    currentPhase: "Research (RAC)",
    detailedStatus: "In Progress: RAC & Registration",
    statusColor: "yellow",
    lastActivityDate: "2025-08-10",
    dateOfBirth: "1998-03-15",
    admissionDate: "2024-07-01",
    email: "arjun.mehta@mitwpu.edu.in",
    contactNumber: "+91 98765 43210",
    caste: "General",
    major: "Machine Learning & Computer Vision",
    gender: "Male",
    supervisorId: "sup-1",
  },
  {
    id: "2",
    fullName: "Sneha Patil",
    registrationNumber: "PRN-2023-045",
    batchYear: 2023,
    department: "Electronics Engineering",
    currentPhase: "Research (RAC)",
    detailedStatus: "RAC Formed, Title Approved",
    statusColor: "green",
    lastActivityDate: "2025-08-12",
    dateOfBirth: "1996-11-22",
    admissionDate: "2023-07-15",
    email: "sneha.patil@mitwpu.edu.in",
    contactNumber: "+91 91234 56789",
    caste: "OBC",
    major: "VLSI Design & Embedded Systems",
    gender: "Female",
    supervisorId: "sup-2",
  },
  {
    id: "3",
    fullName: "Rohan Das",
    registrationNumber: "PRN-2022-012",
    batchYear: 2022,
    department: "Mechanical Engineering",
    currentPhase: "Progress Loop",
    detailedStatus: "Due: Progress Seminar 2",
    statusColor: "red",
    lastActivityDate: "2025-07-20",
    dateOfBirth: "1995-06-08",
    admissionDate: "2022-08-01",
    email: "rohan.das@mitwpu.edu.in",
    contactNumber: "+91 87654 32109",
    caste: "SC",
    major: "Thermal Engineering & Fluid Dynamics",
    gender: "Male",
    supervisorId: "sup-1",
  },
  {
    id: "4",
    fullName: "Priya Singh",
    registrationNumber: "PRN-2021-099",
    batchYear: 2021,
    department: "Civil Engineering",
    currentPhase: "Defense",
    detailedStatus: "Review: Presynopsis Submitted",
    statusColor: "yellow",
    lastActivityDate: "2025-08-13",
    dateOfBirth: "1994-09-30",
    admissionDate: "2021-07-05",
    email: "priya.singh@mitwpu.edu.in",
    contactNumber: "+91 99887 76655",
    caste: "General",
    major: "Structural Engineering & Sustainability",
    gender: "Female",
    supervisorId: "sup-2",
  },
];

export const MOCK_STUDENTS: Student[] =
  StudentSchema.array().parse(RAW_STUDENTS);

// ---------------------------------------------------------------------------
// Mutable in-memory registry — survives client-side navigation within a
// session. Seeded from MOCK_STUDENTS; new scholars are added via
// registerStudent() so the detail page can always find them.
// ---------------------------------------------------------------------------

export const STUDENT_REGISTRY = new Map<string, Student>(
  MOCK_STUDENTS.map((s) => [s.id, s]),
);

export function registerStudent(student: Student): void {
  STUDENT_REGISTRY.set(student.id, student);
}

export function updateStudent(student: Student): void {
  STUDENT_REGISTRY.set(student.id, student);
}

// ---------------------------------------------------------------------------
// Supervisor mock data
// ---------------------------------------------------------------------------

const RAW_SUPERVISORS = [
  {
    id: "sup-1",
    name: "Dr. Anand Kulkarni",
    email: "anand.kulkarni@mitwpu.edu.in",
    areasOfInterest:
      "Machine Learning, Computer Vision, Deep Learning, Robotics",
    website: "https://mitwpu.edu.in/faculty/anand-kulkarni",
    contactNumber: "+91 98601 11223",
    profilePicture: null,
    assignedStudents: ["1", "3"],
    department: "Computer Science",
    designation: "Associate Professor",
  },
  {
    id: "sup-2",
    name: "Dr. Meera Joshi",
    email: "meera.joshi@mitwpu.edu.in",
    areasOfInterest: "VLSI Design, Embedded Systems, Signal Processing, IoT",
    website: "https://mitwpu.edu.in/faculty/meera-joshi",
    contactNumber: "+91 98602 44556",
    profilePicture: null,
    assignedStudents: ["2", "4"],
    department: "Electronics Engineering",
    designation: "Professor",
  },
];

export const MOCK_SUPERVISORS: Supervisor[] =
  SupervisorSchema.array().parse(RAW_SUPERVISORS);

export const SUPERVISOR_REGISTRY = new Map<string, Supervisor>(
  MOCK_SUPERVISORS.map((s) => [s.id, s]),
);

export function registerSupervisor(supervisor: Supervisor): void {
  SUPERVISOR_REGISTRY.set(supervisor.id, supervisor);
}

export function updateSupervisor(supervisor: Supervisor): void {
  SUPERVISOR_REGISTRY.set(supervisor.id, supervisor);
}
