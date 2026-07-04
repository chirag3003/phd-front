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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/api";
import {
  type Supervisor,
  CreateSupervisorInputSchema,
  UpdateSupervisorInputSchema,
} from "@/lib/validators";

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
    contactNumber: s.contactNumber ?? "",
    department: s.department ?? "",
    designation: s.designation ?? "",
    areasOfInterest: s.areasOfInterest ?? "",
    website: s.website ?? "",
  };
}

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
    const payload = {
      name: fields.name,
      email: fields.email,
      websiteLink: fields.website || undefined,
      designation: fields.designation || undefined,
      department: fields.department || undefined,
      interestArea: fields.areasOfInterest
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      phoneNumber: fields.contactNumber,
    };

    const schema = mode === "create" ? CreateSupervisorInputSchema : UpdateSupervisorInputSchema;
    const result = schema.safeParse(payload);

    if (result.success) {
      setErrors({});
      return true;
    }

    const newErrors: FormErrors = {};
    for (const issue of result.error.issues) {
      const pathField = issue.path[0];
      let key: keyof FormFields;
      if (pathField === "websiteLink") key = "website";
      else if (pathField === "phoneNumber") key = "contactNumber";
      else if (pathField === "interestArea") key = "areasOfInterest";
      else key = pathField as keyof FormFields;

      if (!newErrors[key]) newErrors[key] = issue.message;
    }
    setErrors(newErrors);
    return false;
  }

  async function handleSave() {
    if (!validate()) return;

    const payload = {
      name: fields.name,
      email: fields.email,
      websiteLink: fields.website,
      designation: fields.designation || undefined,
      department: fields.department,
      interestArea: fields.areasOfInterest
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      phoneNumber: fields.contactNumber,
    };

    try {
      setSaving(true);
      if (mode === "create") {
        const parsedPayload = CreateSupervisorInputSchema.parse(payload);
        const newSup = await api.supervisors.create(parsedPayload);
        onSave?.(newSup);
        onOpenChange(false);
        toast.success(`Supervisor "${newSup.name}" added successfully`);
      } else {
        const parsedPayload = UpdateSupervisorInputSchema.parse(payload);
        const updatedSup = await api.supervisors.update(
          supervisor!._id || supervisor!.id,
          parsedPayload,
        );
        onSave?.(updatedSup);
        onOpenChange(false);
        toast.success("Supervisor profile updated");
      }
    } catch (err: any) {
      toast.error(mode === "create" ? "Failed to add supervisor" : "Failed to update supervisor", {
        description: err.response?.data?.message || err.message || "An error occurred",
      });
    } finally {
      setSaving(false);
    }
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
                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-designation" className="text-base">
                  Designation
                </Label>
                <Select
                  value={fields.designation}
                  onValueChange={(v) => set("designation", v === "__none__" ? "" : v)}
                >
                  <SelectTrigger id="sup-designation" className="h-11 text-base">
                    <SelectValue placeholder="Select designation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    <SelectItem value="Professor">Professor</SelectItem>
                    <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                    <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                    <SelectItem value="Lecturer">Lecturer</SelectItem>
                  </SelectContent>
                </Select>
                {errors.designation && (
                  <p className="text-sm text-red-600">{errors.designation}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-department" className="text-base">
                  Department <span className="text-red-500">*</span>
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
                Areas of Interest (comma separated) <span className="text-red-500">*</span>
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
                {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup-phone" className="text-base">
                  Contact Number (10 digits) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sup-phone"
                  value={fields.contactNumber}
                  onChange={(e) => set("contactNumber", e.target.value)}
                  placeholder="9860000000"
                  className="h-11 text-base"
                />
                {errors.contactNumber && (
                  <p className="text-sm text-red-600">{errors.contactNumber}</p>
                )}
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="sup-website" className="text-base">
                  Website URL <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sup-website"
                  type="url"
                  value={fields.website}
                  onChange={(e) => set("website", e.target.value)}
                  placeholder="https://mitwpu.edu.in/faculty/..."
                  className="h-11 text-base"
                />
                {errors.website && <p className="text-sm text-red-600">{errors.website}</p>}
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
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="button" size="lg" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Add Supervisor" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
