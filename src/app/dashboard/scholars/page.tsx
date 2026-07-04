"use client";

import { useEffect, useState } from "react";
import { NewScholarDialog } from "@/components/dashboard/new-scholar-dialog";
import { ScholarTable } from "@/components/dashboard/scholar-table";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import type { Student, Supervisor } from "@/lib/validators";

export default function ScholarsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([api.scholars.getAll(), api.supervisors.getAll()])
      .then(([scholarRes, supervisorRes]) => {
        setStudents(scholarRes.items);
        setSupervisors(supervisorRes.items);
      })
      .catch((err) => {
        console.error("Failed to load scholars", err);
        setError("Failed to load scholars. Please check if the server is running.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRegister = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading scholars...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-3">
          <p className="text-sm text-destructive font-medium">{error}</p>
          <Button onClick={loadData} variant="outline" size="sm">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ── Page Header ── */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Scholar Directory</h1>
          <p className="text-muted-foreground mt-1.5 text-base">
            Browse and manage all registered PhD scholars. Click a scholar to view their full
            lifecycle timeline.
          </p>
        </div>
        <div className="shrink-0">
          <NewScholarDialog onRegister={handleRegister} />
        </div>
      </header>

      {/* ── Scholar Table with built-in search + phase filters ── */}
      <ScholarTable students={students} supervisors={supervisors} />
    </div>
  );
}
