import { type TimelineStep, TimelineStepSchema } from "@/lib/validators";

// ---------------------------------------------------------------------------
// Fresh Phase-1 timeline — used for newly registered scholars with no history
// ---------------------------------------------------------------------------

export function createFreshTimeline(): TimelineStep[] {
  return TimelineStepSchema.array().parse([
    {
      id: "p1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: "active",
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: false },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: false },
      ],
    },
    {
      id: "p2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: "locked",
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: false },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: false },
        {
          label: "Upload Title Approval Letter",
          type: "upload",
          isDone: false,
        },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: false,
        },
      ],
    },
    {
      id: "p3",
      title: "Phase 3: Progress Seminar 1",
      description: "First 6-monthly review with RAC committee.",
      status: "locked",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: false },
        {
          label: "Seminar Outcome: Satisfactory",
          type: "toggle",
          isDone: false,
        },
      ],
    },
    {
      id: "p4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: "locked",
      actions: [],
    },
  ]);
}

// ---------------------------------------------------------------------------
// Per-student timelines keyed by student ID
// ---------------------------------------------------------------------------

const RAW_TIMELINES: Record<string, unknown[]> = {
  // Arjun Mehta — stuck at Phase 2 (RAC & Registration)
  "1": [
    {
      id: "1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: "completed",
      date: "10 Aug 2024",
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: true },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: true },
      ],
    },
    {
      id: "2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: "active",
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: true },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: false },
        {
          label: "Upload Title Approval Letter",
          type: "upload",
          isDone: false,
        },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: false,
        },
      ],
    },
    {
      id: "3",
      title: "Phase 3: Progress Seminar 1",
      description: "First 6-monthly review with RAC committee.",
      status: "locked",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: false },
        {
          label: "Seminar Outcome: Satisfactory",
          type: "toggle",
          isDone: false,
        },
      ],
    },
    {
      id: "4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: "locked",
      actions: [],
    },
  ],

  // Sneha Patil — on track in Research (RAC), title approved
  "2": [
    {
      id: "1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: "completed",
      date: "15 Mar 2023",
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: true },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: true },
      ],
    },
    {
      id: "2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: "completed",
      date: "20 Jun 2023",
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: true },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: true },
        { label: "Upload Title Approval Letter", type: "upload", isDone: true },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: true,
        },
      ],
    },
    {
      id: "3",
      title: "Phase 3: Progress Seminar 1",
      description: "First 6-monthly review with RAC committee.",
      status: "active",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: false },
        {
          label: "Seminar Outcome: Satisfactory",
          type: "toggle",
          isDone: false,
        },
      ],
    },
    {
      id: "4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: "locked",
      actions: [],
    },
  ],

  // Rohan Das — Progress Loop, seminar 2 due
  "3": [
    {
      id: "1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: "completed",
      date: "05 Jan 2022",
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: true },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: true },
      ],
    },
    {
      id: "2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: "completed",
      date: "10 Apr 2022",
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: true },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: true },
        { label: "Upload Title Approval Letter", type: "upload", isDone: true },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: true,
        },
      ],
    },
    {
      id: "3",
      title: "Phase 3: Progress Seminar 1",
      description: "First 6-monthly review with RAC committee.",
      status: "completed",
      date: "12 Oct 2022",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: true },
        {
          label: "Seminar Outcome: Satisfactory",
          type: "toggle",
          isDone: true,
        },
      ],
    },
    {
      id: "3b",
      title: "Phase 3: Progress Seminar 2",
      description: "Second 6-monthly review with RAC committee.",
      status: "active",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: false },
        {
          label: "Seminar Outcome: Satisfactory",
          type: "toggle",
          isDone: false,
        },
      ],
    },
    {
      id: "4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: "locked",
      actions: [],
    },
  ],

  // Priya Singh — in Defense phase, presynopsis submitted
  "4": [
    {
      id: "1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: "completed",
      date: "20 Feb 2021",
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: true },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: true },
      ],
    },
    {
      id: "2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: "completed",
      date: "15 May 2021",
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: true },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: true },
        { label: "Upload Title Approval Letter", type: "upload", isDone: true },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: true,
        },
      ],
    },
    {
      id: "3",
      title: "Phase 3: Progress Seminars",
      description: "Completed 3 satisfactory progress reviews.",
      status: "completed",
      date: "10 Sep 2023",
      actions: [
        {
          label: "Progress Seminar 1 — Satisfactory",
          type: "toggle",
          isDone: true,
        },
        {
          label: "Progress Seminar 2 — Satisfactory",
          type: "toggle",
          isDone: true,
        },
        {
          label: "Progress Seminar 3 — Satisfactory",
          type: "toggle",
          isDone: true,
        },
      ],
    },
    {
      id: "4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: "active",
      actions: [
        {
          label: "Upload Pre-synopsis Report",
          type: "upload",
          isDone: true,
        },
        { label: "Approved for Synopsis", type: "toggle", isDone: false },
        { label: "Upload Final Synopsis", type: "upload", isDone: false },
        { label: "Upload Thesis Draft", type: "upload", isDone: false },
        { label: "Mark Degree Awarded", type: "toggle", isDone: false },
      ],
    },
  ],
};

export const MOCK_TIMELINES: Record<string, TimelineStep[]> =
  Object.fromEntries(
    Object.entries(RAW_TIMELINES).map(([id, steps]) => [
      id,
      TimelineStepSchema.array().parse(steps),
    ]),
  );

// Fallback for unknown IDs: return a fresh Phase-1 timeline
export const getTimelineForStudent = (studentId: string): TimelineStep[] =>
  MOCK_TIMELINES[studentId] ?? createFreshTimeline();
