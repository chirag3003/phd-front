"use client";

import { GraduationCap, PlusIcon } from "lucide-react";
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
  registerStudent,
  SUPERVISOR_REGISTRY,
  updateSupervisor,
} from "@/data/mockData";
import {
  type NewScholarForm,
  NewScholarFormSchema,
  type Student,
} from "@/lib/validators";

interface NewScholarDialogProps {
  onRegister: (student: Student) => void;
}

type NewScholarFormWithSupervisor = NewScholarForm & { supervisorId: string };

const EMPTY_FORM: NewScholarFormWithSupervisor = {
  fullName: "",
  registrationNumber: "",
  batchYear: new Date().getFullYear(),
  department: "",
  supervisorId: "__none__",
};

export function NewScholarDialog({ onRegister }: NewScholarDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NewScholarFormWithSupervisor>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof NewScholarForm, string>>
  >({});

  const handleChange = (
    field: keyof NewScholarFormWithSupervisor,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "batchYear" ? Number(value) || "" : value,
    }));
    // Clear error on change
    if (field !== "supervisorId" && errors[field as keyof NewScholarForm]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = () => {
    const result = NewScholarFormSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof NewScholarForm, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof NewScholarForm;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    const resolvedSupervisorId =
      form.supervisorId === "__none__"
        ? undefined
        : form.supervisorId || undefined;

    const newStudent: Student = {
      _id: `new-${Date.now()}`,
      id: `new-${Date.now()}`,
      name: result.data.fullName,
      fullName: result.data.fullName,
      prn: result.data.registrationNumber,
      registrationNumber: result.data.registrationNumber,
      batchYear: result.data.batchYear,
      department: result.data.department,
      courseProgress: undefined,
      currentPhase: "Course Work",
      detailedStatus: "New registration — awaiting marksheet upload",
      statusColor: "gray",
      lastActivityDate: new Date().toISOString().split("T")[0],
      email: undefined,
      phoneNumber: undefined,
      contactNumber: undefined,
      category: undefined,
      caste: undefined,
      specialization: undefined,
      major: undefined,
      gender: undefined,
      dateOfBirth: undefined,
      admissionDate: undefined,
      profilePicture: undefined,
      supervisorId: resolvedSupervisorId,
    };

    registerStudent(newStudent);

    // Sync supervisor assignedStudents
    if (resolvedSupervisorId) {
      const sup = SUPERVISOR_REGISTRY.get(resolvedSupervisorId);
      if (sup && !sup.assignedStudents.includes(newStudent.id)) {
        updateSupervisor({
          ...sup,
          assignedStudents: [...sup.assignedStudents, newStudent.id],
        });
      }
    }

    onRegister(newStudent);
    toast.success("Scholar registered", {
      description: `${result.data.fullName} has been added to the system.`,
    });
    setOpen(false);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (!val) {
      setForm(EMPTY_FORM);
      setErrors({});
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" size="lg" className="gap-2 h-11">
          <PlusIcon className="w-5 h-5" />
          Register New Scholar
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                Register New Scholar
              </DialogTitle>
              <DialogDescription className="text-sm">
                Create a new PhD scholar profile. The timeline will start at
                Phase 1: Course Work.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Full Name */}
          <div className="space-y-1.5">
            <Label htmlFor="fullName" className="text-sm font-medium">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="fullName"
              type="text"
              placeholder="e.g. Dr. Rahul Sharma"
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              aria-invalid={!!errors.fullName}
              className="h-11 text-base"
            />
            {errors.fullName && (
              <p className="text-sm text-destructive">{errors.fullName}</p>
            )}
          </div>

          {/* Registration Number */}
          <div className="space-y-1.5">
            <Label htmlFor="registrationNumber" className="text-sm font-medium">
              Registration / PRN Number{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="registrationNumber"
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

          {/* Batch Year + Department side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="batchYear" className="text-sm font-medium">
                Batch Year <span className="text-destructive">*</span>
              </Label>
              <Input
                id="batchYear"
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
                <p className="text-sm text-destructive">{errors.batchYear}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department" className="text-sm font-medium">
                Department <span className="text-destructive">*</span>
              </Label>
              <Input
                id="department"
                type="text"
                placeholder="e.g. Computer Science"
                value={form.department}
                onChange={(e) => handleChange("department", e.target.value)}
                aria-invalid={!!errors.department}
                className="h-11 text-base"
              />
              {errors.department && (
                <p className="text-sm text-destructive">{errors.department}</p>
              )}
            </div>
          </div>

          {/* Supervisor */}
          <div className="space-y-1.5">
            <Label htmlFor="new-supervisor" className="text-sm font-medium">
              Supervisor
            </Label>
            <Select
              value={form.supervisorId}
              onValueChange={(v) => handleChange("supervisorId", v)}
            >
              <SelectTrigger id="new-supervisor" className="h-11 text-base">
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

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="h-11"
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} className="h-11 gap-2">
            <GraduationCap className="w-4 h-4" />
            Register Scholar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
