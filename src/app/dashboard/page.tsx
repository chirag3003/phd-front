"use client";

import { useEffect, useState } from "react";
import { NewScholarDialog } from "@/components/dashboard/new-scholar-dialog";
import { ScholarTable } from "@/components/dashboard/scholar-table";
import { StatCards } from "@/components/dashboard/stat-cards";
import { Separator } from "@/components/ui/separator";
import api from "@/lib/api";
import type { Student } from "@/lib/validators";

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [supervisorCount, setSupervisorCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.scholars.getAll(), api.supervisors.getAll()])
      .then(([scholarRes, supervisorRes]) => {
        setStudents(scholarRes.items);
        setSupervisorCount(supervisorRes.total);
      })
      .catch((err) => {
        console.error("Failed to load dashboard data", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleRegister = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* ── Page Header ── */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Welcome, Dr. Supervisor
          </h1>
          <p className="text-muted-foreground mt-1.5 text-base">
            Here is an overview of your PhD scholars and their current progress.
          </p>
        </div>
        <div className="shrink-0">
          <NewScholarDialog onRegister={handleRegister} />
        </div>
      </header>

      {/* ── Stat Cards ── */}
      <StatCards students={students} supervisorCount={supervisorCount} />

      <Separator />

      {/* ── Scholar Directory ── */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-foreground">Scholar Directory</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Click on a scholar to view their full PhD lifecycle timeline.
          </p>
        </div>
        <ScholarTable students={students} />
      </section>
    </div>
  );
}
