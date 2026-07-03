"use client";

import {
  ArrowLeft,
  Cake,
  CalendarCheck,
  CalendarDays,
  GraduationCap,
  Mail,
  Microscope,
  Phone,
  ShieldCheck,
  Trash2,
  UserCircle2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SupervisorCard } from "@/components/supervisor/supervisor-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
import { cn, getInitials } from "@/lib/utils";
import {
  PHASE_CONFIG,
  STATUS_COLOR_CONFIG,
  type Student,
  type Supervisor,
} from "@/lib/validators";
import { EditScholarDialog } from "./edit-scholar-dialog";

function formatDate(iso: string | Date | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface ProfileFieldProps {
  icon: React.ReactNode;
  label: string;
  value: string | undefined;
}

function ProfileField({ icon, label, value }: ProfileFieldProps) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      <div className="mt-0.5 shrink-0 text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground leading-none mb-0.5">
          {label}
        </p>
        <p
          className={cn(
            "text-sm font-medium leading-snug truncate",
            !value ? "text-muted-foreground/50 italic" : "text-foreground",
          )}
        >
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

interface StudentHeaderProps {
  student: Student;
  supervisor?: Supervisor;
  onSave?: (updated: Student) => void;
  onDelete?: () => void;
}

export function StudentHeader({
  student,
  supervisor,
  onSave,
  onDelete,
}: StudentHeaderProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const phaseConfig = PHASE_CONFIG[student.currentPhase];
  const statusConfig = STATUS_COLOR_CONFIG[student.statusColor];

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.scholars.delete(student._id || student.id);
      toast.success("Scholar deleted successfully");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error("Failed to delete scholar", {
        description: err.response?.data?.message || err.message,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href="/dashboard"
                className="text-base text-muted-foreground hover:text-foreground flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-base font-medium text-foreground">
              {student.fullName}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Profile card */}
      <Card className="py-0 overflow-hidden">
        {/* Colored top accent bar */}
        <div
          className={cn(
            "h-1.5 w-full",
            student.statusColor === "green" && "bg-green-500",
            student.statusColor === "red" && "bg-red-500",
            student.statusColor === "yellow" && "bg-yellow-500",
            student.statusColor === "gray" && "bg-gray-400",
          )}
        />

        <CardContent className="p-6 space-y-5">
          {/* ── Top row: avatar + name + badges + edit ── */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            {/* Left: Avatar + name + reg */}
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary font-bold text-xl shrink-0 border-2 border-primary/20">
                {getInitials(student.fullName)}
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold text-foreground leading-tight">
                  {student.fullName}
                </h1>
                <p className="text-sm text-muted-foreground font-mono">
                  {student.registrationNumber}
                </p>
              </div>
            </div>

            {/* Right: phase badge + status dot + edit/delete buttons */}
            <div className="flex sm:flex-col items-start sm:items-end gap-2">
              <span
                className={cn(
                  "inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border",
                  phaseConfig.badgeClass,
                )}
              >
                <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
                {phaseConfig.label}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <span
                  className={cn(
                    "inline-block w-2.5 h-2.5 rounded-full shrink-0",
                    statusConfig.dotClass,
                  )}
                />
                <span className={statusConfig.textClass}>
                  {student.detailedStatus}
                </span>
              </span>
              <div className="flex items-center gap-2">
                {onSave && (
                  <EditScholarDialog student={student} onSave={onSave} />
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" size="sm" className="h-9 gap-1.5">
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Scholar?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete <strong>{student.fullName}</strong> and all
                        associated phase records. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive hover:bg-destructive/90"
                        onClick={handleDelete}
                        disabled={deleting}
                      >
                        {deleting ? "Deleting..." : "Delete Scholar"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="border-t border-border/60" />

          {/* ── Profile details grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            <ProfileField
              icon={<UserCircle2 className="w-4 h-4" />}
              label="Gender"
              value={student.gender}
            />
            <ProfileField
              icon={<Cake className="w-4 h-4" />}
              label="Date of Birth"
              value={formatDate(student.dateOfBirth)}
            />
            <ProfileField
              icon={<ShieldCheck className="w-4 h-4" />}
              label="Caste / Category"
              value={student.caste}
            />
            <ProfileField
              icon={<CalendarCheck className="w-4 h-4" />}
              label="Admission Date"
              value={formatDate(student.admissionDate)}
            />
            <ProfileField
              icon={<CalendarDays className="w-4 h-4" />}
              label="Batch Year"
              value={String(student.batchYear)}
            />
            <ProfileField
              icon={<GraduationCap className="w-4 h-4" />}
              label="Department"
              value={student.department}
            />
            <ProfileField
              icon={<Microscope className="w-4 h-4" />}
              label="Major / Specialization"
              value={student.major}
            />
            <ProfileField
              icon={<Mail className="w-4 h-4" />}
              label="Email"
              value={student.email}
            />
            <ProfileField
              icon={<Phone className="w-4 h-4" />}
              label="Contact Number"
              value={student.contactNumber}
            />
          </div>

          {/* ── Supervisor section ── */}
          <div className="border-t border-border/60 pt-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Supervisor
            </p>
            {supervisor ? (
              <SupervisorCard supervisor={supervisor} compact />
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No supervisor assigned.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
