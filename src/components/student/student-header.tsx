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
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { cn, formatPRN, getInitials } from "@/lib/utils";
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
    <div className="flex items-start gap-3 py-4 px-5">
      <div className="mt-0.5 shrink-0 text-muted-foreground/70">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground leading-none mb-1">
          {label}
        </p>
        <p
          className={cn(
            "text-sm font-semibold leading-snug truncate",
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
      router.push("/dashboard/scholars");
    } catch (err: any) {
      toast.error("Failed to delete scholar", {
        description: err.response?.data?.message || err.message,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href="/dashboard"
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors duration-150"
              >
                Dashboard
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                href="/dashboard/scholars"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                Scholars
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-sm font-medium text-foreground">
              {student.fullName}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Profile card — no shadow, clean border */}
      <div className="rounded-[18px] border border-border/60 bg-card overflow-hidden">
        <div className="p-7 pb-6">
          {/* ── Top row: avatar + name + actions ── */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
            {/* Left: Avatar + name + PRN + badges */}
            <div className="flex items-center gap-5">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary/15 to-primary/5 text-primary font-bold text-xl shrink-0 border border-primary/10">
                {getInitials(student.fullName)}
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold text-foreground leading-tight tracking-tight">
                  {student.fullName}
                </h1>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-sm text-muted-foreground font-mono">
                    {formatPRN(student.registrationNumber)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold",
                      phaseConfig.badgeClass,
                    )}
                  >
                    <GraduationCap className="w-3 h-3 mr-1" />
                    {phaseConfig.label}
                  </span>
                </div>
                <span className="flex items-center gap-1.5 text-sm">
                  <span
                    className={cn(
                      "inline-block w-2 h-2 rounded-full shrink-0",
                      statusConfig.dotClass,
                    )}
                  />
                  <span className={cn("font-medium", statusConfig.textClass)}>
                    {student.detailedStatus}
                  </span>
                </span>
              </div>
            </div>

            {/* Right: action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {onSave && (
                <EditScholarDialog student={student} onSave={onSave} />
              )}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 rounded-[10px] text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                  >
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

        {/* ── Profile details — 3 column grid with dividers ── */}
        <div className="border-t border-border/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-x divide-border/40">
            {/* Row 1 */}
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
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-x divide-border/40 border-t border-border/40">
            {/* Row 2 */}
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
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-x divide-border/40 border-t border-border/40">
            {/* Row 3 */}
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
        </div>

        {/* ── Supervisor section ── */}
        <div className="border-t border-border/50 p-7">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Supervisor
          </p>
          {supervisor ? (
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border/50 bg-muted/15">
              <div className="flex items-center gap-4 min-w-0">
                <Avatar className="h-11 w-11 shrink-0">
                  <AvatarFallback className="bg-gradient-to-br from-primary/15 to-primary/5 text-primary font-semibold text-sm border border-primary/10">
                    {getInitials(supervisor.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-semibold text-foreground leading-tight">
                      {supervisor.name}
                    </span>
                    {supervisor.designation && (
                      <Badge variant="secondary" className="text-[11px] font-medium px-2 py-0.5 rounded-md">
                        {supervisor.designation}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-sm text-muted-foreground">
                    {supervisor.department && <span>{supervisor.department}</span>}
                    {supervisor.department && supervisor.email && <span>·</span>}
                    {supervisor.email && <span>{supervisor.email}</span>}
                  </div>
                </div>
              </div>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="shrink-0 h-9 gap-1.5 rounded-[10px] text-sm"
              >
                <Link href={`/dashboard/supervisors/${supervisor.id}`}>
                  <UserRound className="w-3.5 h-3.5" />
                  View Profile
                </Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border/60 bg-muted/10 p-5 text-center">
              <p className="text-sm text-muted-foreground">
                No supervisor assigned yet.
              </p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Assign a supervisor from the scholar edit dialog.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
