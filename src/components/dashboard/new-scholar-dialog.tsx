"use client";

import { GraduationCap, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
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
import api from "@/lib/api";
import {
  type Student,
  CreateScholarInputSchema,
  type Supervisor,
} from "@/lib/validators";

interface NewScholarDialogProps {
  onRegister: (student: Student) => void;
}

type FormFields = {
  fullName: string;
  registrationNumber: string;
  batchYear: number | "";
  department: string;
  email: string;
  gender: "Male" | "Female" | "Other" | "";
  dateOfBirth: string;
  category: "General" | "SC" | "ST" | "OBC" | "EWS" | "";
  admissionDate: string;
  specialization: string;
  phoneNumber: string;
  supervisorId: string;
};

type FormErrors = Partial<Record<keyof FormFields, string>>;

const EMPTY_FORM: FormFields = {
  fullName: "",
  registrationNumber: "",
  batchYear: new Date().getFullYear(),
  department: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  category: "",
  admissionDate: "",
  specialization: "",
  phoneNumber: "",
  supervisorId: "__none__",
};

export function NewScholarDialog({ onRegister }: NewScholarDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormFields>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      api.supervisors
        .getAll()
        .then((res) => {
          setSupervisors(res.items);
        })
        .catch((err) => {
          console.error("Failed to load supervisors", err);
        });
    }
  }, [open]);

  const handleChange = (field: keyof FormFields, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "batchYear" ? (value === "" ? "" : Number(value)) : value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async () => {
    // Construct payload for CreateScholarInputSchema validation.
    // Convert DOB and Admission Date to ISO datetime strings.
    const payload = {
      name: form.fullName,
      prn: form.registrationNumber,
      email: form.email,
      gender: form.gender === "" ? undefined : form.gender,
      dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : undefined,
      category: form.category === "" ? undefined : form.category,
      admissionDate: form.admissionDate ? new Date(form.admissionDate).toISOString() : undefined,
      batchYear: form.batchYear === "" ? undefined : Number(form.batchYear),
      specialization: form.specialization,
      department: form.department,
      phoneNumber: form.phoneNumber,
      supervisorId:
        form.supervisorId === "__none__" || !form.supervisorId
          ? undefined
          : form.supervisorId,
    };

    const result = CreateScholarInputSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: FormErrors = {};
      for (const issue of result.error.issues) {
        const pathField = issue.path[0];
        let key: keyof FormFields;
        if (pathField === "name") key = "fullName";
        else if (pathField === "prn") key = "registrationNumber";
        else if (pathField === "phoneNumber") key = "phoneNumber";
        else key = pathField as keyof FormFields;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    try {
      setSubmitting(true);
      const newStudent = await api.scholars.create(result.data);
      onRegister(newStudent);
      toast.success("Scholar registered", {
        description: `${newStudent.fullName} has been added to the system.`,
      });
      setOpen(false);
      setForm(EMPTY_FORM);
      setErrors({});
    } catch (err: any) {
      toast.error("Registration failed", {
        description: err.response?.data?.message || err.message || "An error occurred",
      });
    } finally {
      setSubmitting(false);
    }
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

      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">Register New Scholar</DialogTitle>
              <DialogDescription className="text-sm">
                Create a new PhD scholar profile. The timeline will start at Phase 1: Course Work.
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
              placeholder="e.g. Rahul Sharma"
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              aria-invalid={!!errors.fullName}
              className="h-11 text-base"
            />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
          </div>

          {/* Registration Number & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="registrationNumber" className="text-sm font-medium">
                PRN / Registration Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="registrationNumber"
                type="text"
                placeholder="e.g. PRN-2025-001"
                value={form.registrationNumber}
                onChange={(e) => handleChange("registrationNumber", e.target.value)}
                aria-invalid={!!errors.registrationNumber}
                className="h-11 text-base"
              />
              {errors.registrationNumber && (
                <p className="text-sm text-destructive">{errors.registrationNumber}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="e.g. scholar@mitwpu.edu.in"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                aria-invalid={!!errors.email}
                className="h-11 text-base"
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
          </div>

          {/* Gender + DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="gender" className="text-sm font-medium">
                Gender <span className="text-destructive">*</span>
              </Label>
              <Select value={form.gender} onValueChange={(v) => handleChange("gender", v)}>
                <SelectTrigger id="gender" className="h-11 text-base">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && <p className="text-sm text-destructive">{errors.gender}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dateOfBirth" className="text-sm font-medium">
                Date of Birth <span className="text-destructive">*</span>
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                aria-invalid={!!errors.dateOfBirth}
                className="h-11 text-base"
              />
              {errors.dateOfBirth && (
                <p className="text-sm text-destructive">{errors.dateOfBirth}</p>
              )}
            </div>
          </div>

          {/* Category + Specialization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-sm font-medium">
                Category / Caste <span className="text-destructive">*</span>
              </Label>
              <Select value={form.category} onValueChange={(v) => handleChange("category", v)}>
                <SelectTrigger id="category" className="h-11 text-base">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="OBC">OBC</SelectItem>
                  <SelectItem value="SC">SC</SelectItem>
                  <SelectItem value="ST">ST</SelectItem>
                  <SelectItem value="EWS">EWS</SelectItem>
                </SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="specialization" className="text-sm font-medium">
                Specialization / Major <span className="text-destructive">*</span>
              </Label>
              <Input
                id="specialization"
                type="text"
                placeholder="e.g. Computer Science"
                value={form.specialization}
                onChange={(e) => handleChange("specialization", e.target.value)}
                aria-invalid={!!errors.specialization}
                className="h-11 text-base"
              />
              {errors.specialization && (
                <p className="text-sm text-destructive">{errors.specialization}</p>
              )}
            </div>
          </div>

          {/* Admission Date + Batch Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="admissionDate" className="text-sm font-medium">
                Admission Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="admissionDate"
                type="date"
                value={form.admissionDate}
                onChange={(e) => handleChange("admissionDate", e.target.value)}
                aria-invalid={!!errors.admissionDate}
                className="h-11 text-base"
              />
              {errors.admissionDate && (
                <p className="text-sm text-destructive">{errors.admissionDate}</p>
              )}
            </div>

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
              {errors.batchYear && <p className="text-sm text-destructive">{errors.batchYear}</p>}
            </div>
          </div>

          {/* Phone Number + Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phoneNumber" className="text-sm font-medium">
                Phone Number (10 digits) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="e.g. 9876543210"
                value={form.phoneNumber}
                onChange={(e) => handleChange("phoneNumber", e.target.value)}
                aria-invalid={!!errors.phoneNumber}
                className="h-11 text-base"
              />
              {errors.phoneNumber && (
                <p className="text-sm text-destructive">{errors.phoneNumber}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department" className="text-sm font-medium">
                Department <span className="text-destructive">*</span>
              </Label>
              <Input
                id="department"
                type="text"
                placeholder="e.g. CS / Electronics"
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
            <Select value={form.supervisorId} onValueChange={(v) => handleChange("supervisorId", v)}>
              <SelectTrigger id="new-supervisor" className="h-11 text-base">
                <SelectValue placeholder="Select supervisor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {supervisors.map((sup) => (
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
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} className="h-11 gap-2" disabled={submitting}>
            <GraduationCap className="w-4 h-4" />
            {submitting ? "Registering..." : "Register Scholar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
