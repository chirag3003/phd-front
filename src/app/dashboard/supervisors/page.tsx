"use client";

import { UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { EditSupervisorDialog } from "@/components/supervisor/edit-supervisor-dialog";
import { SupervisorTable } from "@/components/supervisor/supervisor-table";
import { Button } from "@/components/ui/button";
import { SUPERVISOR_REGISTRY } from "@/data/mockData";
import type { Supervisor } from "@/lib/validators";

export default function SupervisorsPage() {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Load from registry on mount
  useEffect(() => {
    setSupervisors(Array.from(SUPERVISOR_REGISTRY.values()));
  }, []);

  function handleSave(_supervisor: Supervisor) {
    setSupervisors(Array.from(SUPERVISOR_REGISTRY.values()));
    setDialogOpen(false);
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Supervisors</h1>
          <p className="text-muted-foreground mt-1 text-base">
            Manage faculty supervisors and their assigned scholars.
          </p>
        </div>
        <Button
          size="lg"
          className="gap-2 shrink-0"
          onClick={() => setDialogOpen(true)}
        >
          <UserPlus className="h-5 w-5" />
          Add Supervisor
        </Button>
      </div>

      {/* Table */}
      <SupervisorTable supervisors={supervisors} />

      {/* Add Supervisor dialog */}
      <EditSupervisorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />
    </div>
  );
}
