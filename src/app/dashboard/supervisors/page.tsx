"use client";

import { UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { EditSupervisorDialog } from "@/components/supervisor/edit-supervisor-dialog";
import { SupervisorTable } from "@/components/supervisor/supervisor-table";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import type { Supervisor } from "@/lib/validators";

export default function SupervisorsPage() {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSupervisors = () => {
    setLoading(true);
    setError(null);
    api.supervisors
      .getAll()
      .then((res) => {
        setSupervisors(res.items);
      })
      .catch((err) => {
        console.error("Failed to load supervisors", err);
        setError("Failed to load supervisors. Please check if the server is running.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSupervisors();
  }, []);

  function handleSave(_supervisor: Supervisor) {
    loadSupervisors();
    setDialogOpen(false);
  }

  if (loading && supervisors.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading supervisors...</p>
        </div>
      </div>
    );
  }

  if (error && supervisors.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-3">
          <p className="text-sm text-destructive font-medium">{error}</p>
          <Button onClick={loadSupervisors} variant="outline" size="sm">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-sans">Supervisors</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Manage faculty supervisors and their assigned scholars.
          </p>
        </div>
        <Button size="lg" className="gap-2 shrink-0 h-11" onClick={() => setDialogOpen(true)}>
          <UserPlus className="h-5 w-5" />
          Add Supervisor
        </Button>
      </div>

      {/* Table */}
      <SupervisorTable supervisors={supervisors} />

      {/* Add Supervisor dialog */}
      <EditSupervisorDialog open={dialogOpen} onOpenChange={setDialogOpen} onSave={handleSave} />
    </div>
  );
}
