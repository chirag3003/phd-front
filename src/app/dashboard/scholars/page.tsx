"use client";

import { useState } from "react";
import { NewScholarDialog } from "@/components/dashboard/new-scholar-dialog";
import { ScholarTable } from "@/components/dashboard/scholar-table";
import { MOCK_STUDENTS } from "@/data/mockData";
import type { Student } from "@/lib/validators";

export default function ScholarsPage() {
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);

  const handleRegister = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ── Page Header ── */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Scholar Directory
          </h1>
          <p className="text-muted-foreground mt-1.5 text-base">
            Browse and manage all registered PhD scholars. Click a scholar to
            view their full lifecycle timeline.
          </p>
        </div>
        <div className="shrink-0">
          <NewScholarDialog onRegister={handleRegister} />
        </div>
      </header>

      {/* ── Scholar Table with built-in search + phase filters ── */}
      <ScholarTable students={students} />
    </div>
  );
}
