"use client";

import { notFound } from "next/navigation";
import { use, useState } from "react";
import { StudentHeader } from "@/components/student/student-header";
import { Timeline } from "@/components/student/timeline/timeline";
import { STUDENT_REGISTRY, SUPERVISOR_REGISTRY } from "@/data/mockData";
import { getTimelineForStudent } from "@/data/mockTimeline";
import type { Student } from "@/lib/validators";

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const initial = STUDENT_REGISTRY.get(id);

  if (!initial) {
    notFound();
  }

  const [student, setStudent] = useState<Student>(initial);

  const timelineSteps = getTimelineForStudent(id);

  const supervisor = student.supervisorId
    ? SUPERVISOR_REGISTRY.get(student.supervisorId)
    : undefined;

  const handleSave = (updated: Student) => {
    setStudent(updated);
  };

  return (
    <div className="max-w-3xl mx-auto pb-20 space-y-6">
      {/* Student header card with breadcrumb */}
      <StudentHeader
        student={student}
        supervisor={supervisor}
        onSave={handleSave}
      />

      {/* Timeline */}
      <div>
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-foreground">
            PhD Lifecycle Timeline
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            The workflow is sequential — each phase must be completed before the
            next unlocks.
          </p>
        </div>
        <Timeline steps={timelineSteps} studentId={id} />
      </div>
    </div>
  );
}
