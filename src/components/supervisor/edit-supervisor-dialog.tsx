"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { registerSupervisor, updateSupervisor } from "@/data/mockData";
import {
  DesignationSchema,
  type Supervisor,
  SupervisorSchema,
} from "@/lib/validators";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateId(): string {
  return `sup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

type Mode = "create" | "edit";

interface EditSupervisorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When editing, pass the existing supervisor. Omit for create mode. */
  supervisor?: Supervisor;
  onSave?: (supervisor: Supervisor) => void;
}

type FormFields = {
  name: string;
  email: string;
  contactNumber: string;
  department: string;
  designation: "" | Supervisor["designation"];
  areasOfInterest: string;
  website: string;
};

type FormErrors = Partial<Record<keyof FormFields, string>>;

function emptyFields(): FormFields {
  return {
    name: "",
    email: "",
    contactNumber: "",
    department: "",
    designation: "",
    areasOfInterest: "",
    website: "",
  };
}

function fieldsFromSupervisor(s: Supervisor): FormFields {
  return {
    name: s.name,
    email: s.email,
    contactNumber: s.contactNumber,
    department: s.department ?? "",
    designation: s.designation ?? "",
    areasOfInterest: s.areasOfInterest,
    website: s.website ?? "",
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EditSupervisorDialog({
  open,
  onOpenChange,
  supervisor,
  onSave,
}: EditSupervisorDialogProps) {
  const mode: Mode = supervisor ? "edit" : "create";

  const [fields, setFields] = useState<FormFields>(
    supervisor ? fieldsFromSupervisor(supervisor) : emptyFields(),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  // Reset form when dialog opens
  function handleOpenChange(val: boolean) {
    if (val) {
      setFields(supervisor ? fieldsFromSupervisor(supervisor) : emptyFields());
      setErrors({});
    }
    onOpenChange(val);
  }

  function set(field: keyof FormFields, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(): boolean {
    const result = SupervisorSchema.safeParse({
      id: supervisor?.id ?? generateId(),
      name: fields.name,
      email: fields.email,
      contactNumber: fields.contactNumber,
      department: fields.department || undefined,
      designation: fields.designation || undefined,
      areasOfInterest: fields.areasOfInterest,
      website: fields.website || null,
      profilePicture: null,
      assignedStudents: supervisor?.assignedStudents ?? [],
    });

    if (result.success) {
      setErrors({});
      return true;
    }

    const newErrors: FormErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof FormFields;
      if (key && !newErrors[key]) newErrors[key] = issue.message;
    }
    setErrors(newErrors);
    return false;
  }

  function handleSave() {
    if (!validate()) return;
    setSaving(true);

    const updated: Supervisor = {
      id: supervisor?.id ?? generateId(),
      _id: supervisor?._id ?? supervisor?.id ?? generateId(),
      name: fields.name,
      email: fields.email,
      contactNumber: fields.contactNumber,
      phoneNumber: fields.contactNumber,
      department: fields.department,
      designation: fields.designation || undefined,
      areasOfInterest: fields.areasOfInterest,
      interestArea: fields.areasOfInterest
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      website: fields.website || null,
      websiteLink: fields.website || null,
      profilePicture: supervisor?.profilePicture ?? null,
      assignedStudents: supervisor?.assignedStudents ?? [],
    };

    if (mode === "create") {
      registerSupervisor(updated);
    } else {
      updateSupervisor(updated);
    }

    setSaving(false);
    onSave?.(updated);
    onOpenChange(false);
    toast.success(
      mode === "create"
        ? `Supervisor "${updated.name}" added successfully`
        : `Supervisor profile updated`,
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {mode === "create" ? "Add Supervisor" : "Edit Supervisor"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Section: Identity */}
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Identity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="sup-name" className="text-base">
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sup-name"
                  value={fields.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Dr. Anand Kulkarni"
                  className="h-11 text-base"
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-designation" className="text-base">
                  Designation
                </Label>
                <Input
                  id="sup-designation"
                  value={fields.designation}
                  onChange={(e) => set("designation", e.target.value)}
                  placeholder="Associate Professor"
                  className="h-11 text-base"
                />
                {errors.designation && (
                  <p className="text-sm text-red-600">{errors.designation}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-department" className="text-base">
                  Department
                </Label>
                <Input
                  id="sup-department"
                  value={fields.department}
                  onChange={(e) => set("department", e.target.value)}
                  placeholder="Computer Science"
                  className="h-11 text-base"
                />
                {errors.department && (
                  <p className="text-sm text-red-600">{errors.department}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section: Research */}
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Research
            </h3>
            <div className="space-y-1.5">
              <Label htmlFor="sup-areas" className="text-base">
                Areas of Interest
              </Label>
              <Textarea
                id="sup-areas"
                value={fields.areasOfInterest}
                onChange={(e) => set("areasOfInterest", e.target.value)}
                placeholder="Machine Learning, Computer Vision, Deep Learning"
                className="text-base resize-none"
                rows={3}
              />
              {errors.areasOfInterest && (
                <p className="text-sm text-red-600">{errors.areasOfInterest}</p>
              )}
            </div>
          </section>

          {/* Section: Contact */}
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="sup-email" className="text-base">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sup-email"
                  type="email"
                  value={fields.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="faculty@mitwpu.edu.in"
                  className="h-11 text-base"
                />
                {errors.email && (
                  <p className="text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-phone" className="text-base">
                  Contact Number
                </Label>
                <Input
                  id="sup-phone"
                  value={fields.contactNumber}
                  onChange={(e) => set("contactNumber", e.target.value)}
                  placeholder="+91 98600 00000"
                  className="h-11 text-base"
                />
                {errors.contactNumber && (
                  <p className="text-sm text-red-600">{errors.contactNumber}</p>
                )}
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="sup-website" className="text-base">
                  Website
                </Label>
                <Input
                  id="sup-website"
                  type="url"
                  value={fields.website}
                  onChange={(e) => set("website", e.target.value)}
                  placeholder="https://mitwpu.edu.in/faculty/..."
                  className="h-11 text-base"
                />
                {errors.website && (
                  <p className="text-sm text-red-600">{errors.website}</p>
                )}
              </div>
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="lg"
            onClick={handleSave}
            disabled={saving}
          >
            {mode === "create" ? "Add Supervisor" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
