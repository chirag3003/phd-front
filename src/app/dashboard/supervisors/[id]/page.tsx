"use client";

import { ChevronRight, Pencil } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ScholarTable } from "@/components/dashboard/scholar-table";
import { EditSupervisorDialog } from "@/components/supervisor/edit-supervisor-dialog";
import { SupervisorCard } from "@/components/supervisor/supervisor-card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import api from "@/lib/api";
import type { Student, Supervisor } from "@/lib/validators";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SupervisorDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const [supervisor, setSupervisor] = useState<Supervisor | undefined>(undefined);
  const [assignedStudents, setAssignedStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const sup = await api.supervisors.getById(id);
      setSupervisor(sup);

      const scholarsRes = await api.scholars.getAll();
      const students = scholarsRes.items.filter((s: Student) => s.supervisorId === id);
      setAssignedStudents(students);
    } catch (err) {
      console.error("Failed to load supervisor details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  function handleSave(updated: Supervisor) {
    setSupervisor(updated);
    loadData();
  }

  if (loading && !supervisor) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading supervisor profile...</p>
        </div>
      </div>
    );
  }

  if (!supervisor) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <p className="text-muted-foreground text-base">Supervisor not found.</p>
        <Button asChild variant="link" className="mt-2 px-0">
          <Link href="/dashboard/supervisors">Back to Supervisors</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/dashboard">Dashboard</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-4 w-4" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/dashboard/supervisors">Supervisors</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-4 w-4" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>{supervisor.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Supervisor profile card + Edit button */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-gray-900 font-sans">Supervisor Profile</h1>
          <Button
            size="lg"
            variant="outline"
            className="gap-2 shrink-0 h-11"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>
        <SupervisorCard supervisor={supervisor} />
      </div>

      <Separator />

      {/* Assigned Scholars */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 font-sans">
          Assigned Scholars
          <span className="ml-2 text-base font-normal text-muted-foreground">
            ({assignedStudents.length})
          </span>
        </h2>
        {assignedStudents.length > 0 ? (
          <ScholarTable students={assignedStudents} />
        ) : (
          <p className="text-muted-foreground text-base py-6">
            No scholars assigned to this supervisor yet.
          </p>
        )}
      </div>

      {/* Edit dialog */}
      <EditSupervisorDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        supervisor={supervisor}
        onSave={handleSave}
      />
    </div>
  );
}
