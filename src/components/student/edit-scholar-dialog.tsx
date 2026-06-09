"use client";

import { Pencil, UserCog } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SUPERVISOR_REGISTRY,
  updateStudent,
  updateSupervisor,
} from "@/data/mockData";
import {
  type Caste,
  type Gender,
  ScholarProfileFormSchema,
  type Student,
} from "@/lib/validators";

interface EditScholarDialogProps {
  student: Student;
  onSave: (updated: Student) => void;
}

type FormFields = {
  fullName: string;
  registrationNumber: string;
  batchYear: number | "";
  department: string;
  dateOfBirth: string;
  admissionDate: string;
  email: string;
  contactNumber: string;
  caste: Caste | "";
  major: string;
  gender: Gender | "";
  supervisorId: string;
};

type FormErrors = Partial<Record<keyof FormFields, string>>;

function toFormFields(student: Student): FormFields {
  return {
    fullName: student.fullName,
    registrationNumber: student.registrationNumber,
    batchYear: student.batchYear,
    department: student.department,
    dateOfBirth:
      typeof student.dateOfBirth === "string"
        ? student.dateOfBirth
        : student.dateOfBirth?.toISOString().slice(0, 10) ?? "",
    admissionDate:
      typeof student.admissionDate === "string"
        ? student.admissionDate
        : student.admissionDate?.toISOString().slice(0, 10) ?? "",
    email: student.email ?? "",
    contactNumber: student.contactNumber ?? "",
    caste: student.caste ?? "",
    major: student.major ?? "",
    gender: student.gender ?? "",
    supervisorId: student.supervisorId ?? "__none__",
  };
}

export function EditScholarDialog({ student, onSave }: EditScholarDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormFields>(() => toFormFields(student));
  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = (field: keyof FormFields, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]:
        field === "batchYear" ? (value === "" ? "" : Number(value)) : value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = () => {
    // Build parse input — convert empty strings to undefined for optional fields
    const parseInput = {
      fullName: form.fullName,
      registrationNumber: form.registrationNumber,
      batchYear: form.batchYear === "" ? undefined : form.batchYear,
      department: form.department,
      dateOfBirth: form.dateOfBirth || undefined,
      admissionDate: form.admissionDate || undefined,
      email: form.email || undefined,
      contactNumber: form.contactNumber || undefined,
      caste: form.caste || undefined,
      major: form.major || undefined,
      gender: form.gender || undefined,
    };

    const result = ScholarProfileFormSchema.safeParse(parseInput);
    if (!result.success) {
      const fieldErrors: FormErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof FormFields;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    const updated: Student = {
      ...student,
      fullName: result.data.fullName,
      registrationNumber: result.data.registrationNumber,
      batchYear: result.data.batchYear,
      department: result.data.department,
      dateOfBirth: result.data.dateOfBirth,
      admissionDate: result.data.admissionDate,
      email: result.data.email,
      contactNumber: result.data.contactNumber,
      caste: result.data.caste,
      major: result.data.major,
      gender: result.data.gender,
      supervisorId:
        form.supervisorId === "__none__"
          ? undefined
          : form.supervisorId || undefined,
      lastActivityDate: new Date().toISOString().split("T")[0],
    };

    updateStudent(updated);

    // ── Sync supervisor assignedStudents ──────────────────────────────────
    const prevSupId = student.supervisorId;
    const nextSupId = updated.supervisorId;
    if (prevSupId !== nextSupId) {
      // Remove student from old supervisor
      if (prevSupId) {
        const prevSup = SUPERVISOR_REGISTRY.get(prevSupId);
        if (prevSup) {
          updateSupervisor({
            ...prevSup,
            assignedStudents: prevSup.assignedStudents.filter(
              (sid) => sid !== updated.id,
            ),
          });
        }
      }
      // Add student to new supervisor
      if (nextSupId) {
        const nextSup = SUPERVISOR_REGISTRY.get(nextSupId);
        if (nextSup && !nextSup.assignedStudents.includes(updated.id)) {
          updateSupervisor({
            ...nextSup,
            assignedStudents: [...nextSup.assignedStudents, updated.id],
          });
        }
      }
    }
    // ─────────────────────────────────────────────────────────────────────
    onSave(updated);
    toast.success("Profile updated", {
      description: `${updated.fullName}'s profile has been saved.`,
    });
    setOpen(false);
    setErrors({});
  };

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (!val) {
      setForm(toFormFields(student));
      setErrors({});
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit Profile
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                Edit Scholar Profile
              </DialogTitle>
              <DialogDescription className="text-sm">
                Update the scholar's information. Fields marked{" "}
                <span className="text-destructive font-medium">*</span> are
                required.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* ── Section: Identity ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Identity
            </p>
            <div className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-fullName" className="text-sm font-medium">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-fullName"
                  type="text"
                  placeholder="e.g. Arjun Mehta"
                  value={form.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  aria-invalid={!!errors.fullName}
                  className="h-11 text-base"
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName}</p>
                )}
              </div>

              {/* Gender + DOB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-gender" className="text-sm font-medium">
                    Gender
                  </Label>
                  <Select
                    value={form.gender}
                    onValueChange={(v) => handleChange("gender", v)}
                  >
                    <SelectTrigger id="edit-gender" className="h-11 text-base">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-dob" className="text-sm font-medium">
                    Date of Birth
                  </Label>
                  <Input
                    id="edit-dob"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) =>
                      handleChange("dateOfBirth", e.target.value)
                    }
                    className="h-11 text-base"
                  />
                </div>
              </div>

              {/* Caste */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-caste" className="text-sm font-medium">
                  Caste / Category
                </Label>
                <Select
                  value={form.caste}
                  onValueChange={(v) => handleChange("caste", v)}
                >
                  <SelectTrigger id="edit-caste" className="h-11 text-base">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="OBC">OBC</SelectItem>
                    <SelectItem value="SC">SC</SelectItem>
                    <SelectItem value="ST">ST</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── Section: Academic ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Academic
            </p>
            <div className="space-y-4">
              {/* Registration Number */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-reg" className="text-sm font-medium">
                  Registration / PRN Number{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-reg"
                  type="text"
                  placeholder="e.g. PRN-2025-001"
                  value={form.registrationNumber}
                  onChange={(e) =>
                    handleChange("registrationNumber", e.target.value)
                  }
                  aria-invalid={!!errors.registrationNumber}
                  className="h-11 text-base"
                />
                {errors.registrationNumber && (
                  <p className="text-sm text-destructive">
                    {errors.registrationNumber}
                  </p>
                )}
              </div>

              {/* Batch Year + Admission Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="edit-batchYear"
                    className="text-sm font-medium"
                  >
                    Batch Year <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-batchYear"
                    type="number"
                    placeholder="e.g. 2025"
                    value={form.batchYear}
                    onChange={(e) => handleChange("batchYear", e.target.value)}
                    aria-invalid={!!errors.batchYear}
                    className="h-11 text-base"
                    min={2000}
                    max={2100}
                  />
                  {errors.batchYear && (
                    <p className="text-sm text-destructive">
                      {errors.batchYear}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="edit-admissionDate"
                    className="text-sm font-medium"
                  >
                    Admission Date
                  </Label>
                  <Input
                    id="edit-admissionDate"
                    type="date"
                    value={form.admissionDate}
                    onChange={(e) =>
                      handleChange("admissionDate", e.target.value)
                    }
                    className="h-11 text-base"
                  />
                </div>
              </div>

              {/* Department + Major */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="edit-department"
                    className="text-sm font-medium"
                  >
                    Department <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-department"
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={form.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                    aria-invalid={!!errors.department}
                    className="h-11 text-base"
                  />
                  {errors.department && (
                    <p className="text-sm text-destructive">
                      {errors.department}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-major" className="text-sm font-medium">
                    Major / Specialization
                  </Label>
                  <Input
                    id="edit-major"
                    type="text"
                    placeholder="e.g. Machine Learning"
                    value={form.major}
                    onChange={(e) => handleChange("major", e.target.value)}
                    className="h-11 text-base"
                  />
                </div>
              </div>

              {/* Supervisor */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="edit-supervisor"
                  className="text-sm font-medium"
                >
                  Supervisor
                </Label>
                <Select
                  value={form.supervisorId}
                  onValueChange={(v) => handleChange("supervisorId", v)}
                >
                  <SelectTrigger
                    id="edit-supervisor"
                    className="h-11 text-base"
                  >
                    <SelectValue placeholder="Select supervisor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {Array.from(SUPERVISOR_REGISTRY.values()).map((sup) => (
                      <SelectItem key={sup.id} value={sup.id}>
                        {sup.name}
                        {sup.designation ? ` — ${sup.designation}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── Section: Contact ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="edit-email"
                  type="email"
                  placeholder="e.g. scholar@mitwpu.edu.in"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  aria-invalid={!!errors.email}
                  className="h-11 text-base"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-phone" className="text-sm font-medium">
                  Contact Number
                </Label>
                <Input
                  id="edit-phone"
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={form.contactNumber}
                  onChange={(e) =>
                    handleChange("contactNumber", e.target.value)
                  }
                  className="h-11 text-base"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="h-11"
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} className="h-11 gap-2">
            <UserCog className="w-4 h-4" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
