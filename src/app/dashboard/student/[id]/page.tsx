"use client";

import { use, useEffect, useState } from "react";
import { StudentHeader } from "@/components/student/student-header";
import { Timeline } from "@/components/student/timeline/timeline";
import api from "@/lib/api";
import type { Phase1, Phase2, Phase3, Phase4, Student, Supervisor, TimelineStep } from "@/lib/validators";

function mapPhasesToSteps(
  student: Student,
  p1: Phase1 | null,
  p2: Phase2 | null,
  p3List: Phase3[] | null,
  p4: Phase4 | null
): TimelineStep[] {
  // Phase 1
  let p1Status: "completed" | "active" | "locked" = "active";
  let p1Date: string | undefined = undefined;
  if (p1) {
    if (p1.status === "approved") {
      p1Status = "completed";
      p1Date = p1.submissionDate
        ? new Date(p1.submissionDate).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : undefined;
    } else {
      p1Status = "active";
    }
  }

  // Phase 2
  let p2Status: "completed" | "active" | "locked" = "locked";
  let p2Date: string | undefined = undefined;
  if (p1Status === "completed") {
    if (p2) {
      if (p2.status === "approved") {
        p2Status = "completed";
        p2Date = p2.racDate
          ? new Date(p2.racDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : undefined;
      } else {
        p2Status = "active";
      }
    } else {
      p2Status = "active";
    }
  }

  // Phase 3 list
  let p3Steps: TimelineStep[] = [];
  const seminars = p3List || [];

  if (p2Status !== "completed") {
    p3Steps.push({
      id: "p3-seminar-1",
      title: "Phase 3: Progress Seminar 1",
      description: "First 6-monthly review with RAC committee.",
      status: "locked",
      actions: [
        { label: "Upload Progress Report", type: "upload", isDone: false },
        { label: "Seminar Outcome: Satisfactory", type: "toggle", isDone: false },
      ],
    });
  } else {
    // Map existing seminars
    seminars.forEach((sem) => {
      p3Steps.push({
        id: sem._id || `p3-seminar-${sem.seminarNo}`,
        title: `Phase 3: Progress Seminar ${sem.seminarNo}`,
        description: `${
          sem.seminarNo === 1
            ? "First"
            : sem.seminarNo === 2
              ? "Second"
              : sem.seminarNo === 3
                ? "Third"
                : `${sem.seminarNo}th`
        } 6-monthly review with RAC committee.`,
        status: sem.status === "approved" ? "completed" : "active",
        date:
          sem.status === "approved"
            ? "Approved"
            : undefined,
        actions: [
          { label: "Upload Progress Report", type: "upload", isDone: true },
          {
            label: "Seminar Outcome: Satisfactory",
            type: "toggle",
            isDone: sem.status === "approved",
          },
        ],
      });
    });

    // If there are no seminars yet, or the last seminar was approved and we haven't reached Seminar 6
    const lastSem = seminars[seminars.length - 1];
    if (seminars.length === 0) {
      p3Steps.push({
        id: "p3-seminar-1",
        title: "Phase 3: Progress Seminar 1",
        description: "First 6-monthly review with RAC committee.",
        status: "active",
        actions: [
          { label: "Upload Progress Report", type: "upload", isDone: false },
          { label: "Seminar Outcome: Satisfactory", type: "toggle", isDone: false },
        ],
      });
    } else if (lastSem.status === "approved" && lastSem.seminarNo < 6) {
      const nextNo = lastSem.seminarNo + 1;
      p3Steps.push({
        id: `p3-seminar-${nextNo}`,
        title: `Phase 3: Progress Seminar ${nextNo}`,
        description: `${
          nextNo === 2
            ? "Second"
            : nextNo === 3
              ? "Third"
              : `${nextNo}th`
        } 6-monthly review with RAC committee.`,
        status: "active",
        actions: [
          { label: "Upload Progress Report", type: "upload", isDone: false },
          { label: "Seminar Outcome: Satisfactory", type: "toggle", isDone: false },
        ],
      });
    }
  }

  // Phase 4
  // Phase 4 is locked unless Seminar 6 is completed and approved.
  let p4Status: "completed" | "active" | "locked" = "locked";
  const seminar6Approved = seminars.find(
    (s) => s.seminarNo === 6 && s.status === "approved"
  );

  if (seminar6Approved) {
    if (p4) {
      if (p4.stepD?.markDegreeAwarded) {
        p4Status = "completed";
      } else {
        p4Status = "active";
      }
    } else {
      p4Status = "active";
    }
  }

  const p4Actions = [];
  if (p4) {
    p4Actions.push({
      label: "Upload Pre-synopsis Report",
      type: "upload" as const,
      isDone: !!p4.stepA,
    });
    p4Actions.push({
      label: "Approved for Synopsis",
      type: "toggle" as const,
      isDone: !!p4.stepB,
    });
    p4Actions.push({
      label: "Upload Final Synopsis",
      type: "upload" as const,
      isDone: !!p4.stepB,
    });
    p4Actions.push({
      label: "Upload Thesis Draft",
      type: "upload" as const,
      isDone: !!p4.stepC,
    });
    p4Actions.push({
      label: "Mark Degree Awarded",
      type: "toggle" as const,
      isDone: !!p4.stepD?.markDegreeAwarded,
    });
  } else {
    p4Actions.push({
      label: "Upload Pre-synopsis Report",
      type: "upload" as const,
      isDone: false,
    });
    p4Actions.push({
      label: "Approved for Synopsis",
      type: "toggle" as const,
      isDone: false,
    });
    p4Actions.push({
      label: "Upload Final Synopsis",
      type: "upload" as const,
      isDone: false,
    });
    p4Actions.push({
      label: "Upload Thesis Draft",
      type: "upload" as const,
      isDone: false,
    });
    p4Actions.push({
      label: "Mark Degree Awarded",
      type: "toggle" as const,
      isDone: false,
    });
  }

  const steps: TimelineStep[] = [
    {
      id: p1?._id || "p1",
      title: "Phase 1: Course Work",
      description: "Complete mandatory coursework and clear exams.",
      status: p1Status,
      date: p1Date,
      actions: [
        { label: "Upload Marksheet", type: "upload", isDone: !!p1 },
        { label: "Course Work Exam Cleared", type: "toggle", isDone: !!p1 },
      ],
    },
    {
      id: p2?._id || "p2",
      title: "Phase 2: RAC & Registration",
      description: "Form the committee and finalize the research topic.",
      status: p2Status,
      date: p2Date,
      actions: [
        { label: "Form RAC Committee", type: "form", isDone: !!p2 },
        { label: "Finalize & Lock Thesis Title", type: "form", isDone: !!p2 },
        { label: "Upload Title Approval Letter", type: "upload", isDone: !!p2 },
        {
          label: "Upload University Registration Letter",
          type: "upload",
          isDone: !!p2,
        },
      ],
    },
    ...p3Steps,
    {
      id: p4?._id || "p4",
      title: "Phase 4: Submission & Defense",
      description: "Pre-synopsis, synopsis, thesis, and final defense.",
      status: p4Status,
      date: p4?.stepD?.markDegreeAwarded ? "Degree Awarded" : undefined,
      actions: p4Actions,
    },
  ];

  return steps;
}

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [student, setStudent] = useState<Student | null>(null);
  const [supervisor, setSupervisor] = useState<Supervisor | undefined>(undefined);
  const [timelineSteps, setTimelineSteps] = useState<TimelineStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const scholar = await api.scholars.getById(id);
      setStudent(scholar);

      if (scholar.supervisor) {
        setSupervisor(scholar.supervisor);
      } else if (scholar.supervisorId) {
        try {
          const sup = await api.supervisors.getById(scholar.supervisorId);
          setSupervisor(sup);
        } catch (supErr) {
          console.error("Failed to load supervisor", supErr);
        }
      } else {
        setSupervisor(undefined);
      }

      let p1 = null;
      let p2 = null;
      let p3List = null;
      let p4 = null;

      try {
        p1 = await api.phases.phase1.getByScholarId(id);
      } catch (e) {
        console.log("Phase 1 not started or not found", e);
      }

      try {
        p2 = await api.phases.phase2.getByScholarId(id);
      } catch (e) {
        console.log("Phase 2 not started or not found", e);
      }

      try {
        p3List = await api.phases.phase3.getByScholarId(id);
      } catch (e) {
        console.log("Phase 3 not started or not found", e);
      }

      try {
        p4 = await api.phases.phase4.getByScholarId(id);
      } catch (e) {
        console.log("Phase 4 not started or not found", e);
      }

      const steps = mapPhasesToSteps(scholar, p1, p2, p3List, p4);
      setTimelineSteps(steps);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Scholar not found or failed to load profile details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleSave = (updated: Student) => {
    setStudent(updated);
    loadData();
  };

  if (loading && !student) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading scholar profile...</p>
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <h2 className="text-lg font-semibold text-foreground">Error</h2>
        <p className="text-sm text-muted-foreground mt-2">{error || "Scholar not found"}</p>
      </div>
    );
  }

  return (
    <div className="w-[90%] max-w-6xl mx-auto pb-20 space-y-8">
      {/* Student header card with breadcrumb */}
      <StudentHeader
        student={student}
        supervisor={supervisor}
        onSave={handleSave}
      />

      {/* Timeline */}
      <div>
        <div className="mb-6">
          <h2 className="text-[22px] font-bold text-foreground tracking-tight">PhD Lifecycle Timeline</h2>
          <p className="text-sm text-muted-foreground mt-1.5">
            The workflow is sequential — each phase must be completed before the next unlocks.
          </p>
        </div>
        <Timeline
          steps={timelineSteps}
          studentId={id}
          onRefresh={loadData}
        />
      </div>
    </div>
  );
}
