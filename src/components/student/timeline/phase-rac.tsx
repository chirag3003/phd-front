"use client";

import {
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, downloadFile } from "@/lib/utils";
import api from "@/lib/api";

interface PhaseRacProps {
  scholarId: string;
  isCompleted?: boolean;
  onRefresh?: () => void;
}

type UploadedFile = { name: string; file: File };

const SECTION_LABELS = ["RAC Committee", "Title & Approval", "Registration"];

export function PhaseRac({ scholarId, isCompleted, onRefresh }: PhaseRacProps) {
  // Section A
  const [members, setMembers] = useState<string[]>(["", ""]);
  const [committeeSaved, setCommitteeSaved] = useState(false);

  // Section B
  const [title, setTitle] = useState("");
  const [titleApprovalFile, setTitleApprovalFile] = useState<UploadedFile | null>(null);
  const [titleLocked, setTitleLocked] = useState(false);

  // Section C
  const [registrationFile, setRegistrationFile] = useState<UploadedFile | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canLockTitle = title.trim().length >= 5 && !!titleApprovalFile;
  const canConfirmRegistration = titleLocked && !!registrationFile;

  const handleAddMember = () => setMembers((prev) => [...prev, ""]);
  const handleRemoveMember = (idx: number) =>
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  const handleMemberChange = (idx: number, val: string) =>
    setMembers((prev) => prev.map((m, i) => (i === idx ? val : m)));
  const handleSaveCommittee = () => {
    if (members.some((m) => m.trim().length > 0)) setCommitteeSaved(true);
  };

  const activeSection = !committeeSaved ? 0 : !titleLocked ? 1 : 2;

  if (isCompleted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
        {[
          "RAC Committee Formed",
          "Thesis Title Finalized & Locked",
          "University Registration Letter Uploaded",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200"
          >
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <p className="text-sm font-medium text-green-800">{item}</p>
          </div>
        ))}
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!titleApprovalFile || !registrationFile) return;
    try {
      setSubmitting(true);
      const approvalUrl = await api.uploads.uploadFile(titleApprovalFile.file, "rac");
      const registrationUrl = await api.uploads.uploadFile(registrationFile.file, "rac");
      await api.phases.phase2.create({
        scholarId,
        committeeMembers: members.filter((m) => m.trim().length > 0),
        researchTitle: title,
        approvalLetterURL: approvalUrl,
        racDate: new Date().toISOString(),
        status: "approved",
      });
      toast.success("RAC & Registration approved successfully!");
      onRefresh?.();
    } catch (err: any) {
      toast.error("Failed to submit registration details", {
        description: err.response?.data?.message || err.message || "An error occurred",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-4 space-y-4">
      {/* Horizontal stepper tabs */}
      <div className="grid grid-cols-3 gap-2">
        {SECTION_LABELS.map((label, i) => {
          const isDone = i === 0 ? committeeSaved : i === 1 ? titleLocked : false;
          const isActive = i === activeSection;
          const isLocked = i > activeSection;
          return (
            <div
              key={label}
              className={cn(
                "py-2 px-3 rounded-lg text-center transition-all border",
                isDone && "bg-green-50 border-green-200 text-green-700 font-semibold",
                isActive && "bg-primary border-primary text-primary-foreground font-semibold shadow-sm",
                isLocked && "bg-muted/30 border-border text-muted-foreground opacity-50",
              )}
            >
              <div className="text-[10px] uppercase tracking-wider opacity-80">
                Step {String.fromCharCode(65 + i)}
              </div>
              <div className="text-xs mt-0.5 truncate">{label}</div>
            </div>
          );
        })}
      </div>

      {/* Stepper active panel wrapper */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-4 shadow-sm">
        {/* ── Section A ── */}
        {activeSection === 0 && (
          <>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">Form RAC Committee</p>
              <p className="text-xs text-muted-foreground">
                Define the members of the Research Advisory Committee.
              </p>
            </div>
            <div className="space-y-2.5">
              {members.map((member, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder={`Committee Member ${idx + 1}`}
                    value={member}
                    onChange={(e) => handleMemberChange(idx, e.target.value)}
                    className="h-10 text-base"
                    disabled={submitting}
                  />
                  {members.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0 h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                      onClick={() => handleRemoveMember(idx)}
                      disabled={submitting}
                      aria-label="Remove committee member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={handleAddMember}
                disabled={submitting}
              >
                <Plus className="w-4 h-4" />
                Add Member
              </Button>
              <Button
                type="button"
                onClick={handleSaveCommittee}
                disabled={members.filter((m) => m.trim().length > 0).length === 0 || submitting}
                className="h-9 px-4 font-semibold"
              >
                Save Committee Members
              </Button>
            </div>
          </>
        )}

        {/* ── Section B ── */}
        {activeSection === 1 && (
          <>
            <p className="text-xs text-muted-foreground">
              Define the final thesis research topic/title and upload the approved RAC letter.
            </p>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="thesis-title" className="text-sm font-medium">
                  Final Thesis Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="thesis-title"
                  type="text"
                  placeholder="e.g. Deep Learning Approaches for Medical Diagnosis"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 text-base font-medium"
                  disabled={submitting}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Title Approval Letter <span className="text-destructive">*</span>
                </Label>
                {titleApprovalFile ? (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-green-600 shrink-0" />
                      <span className="text-sm font-medium text-green-800 truncate">
                        {titleApprovalFile.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                        onClick={() => downloadFile(titleApprovalFile.file)}
                        aria-label="Download approval letter"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs shrink-0"
                        onClick={() => setTitleApprovalFile(null)}
                        disabled={submitting}
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-24 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer group">
                    <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary mb-1 transition-colors" />
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-primary">
                      Upload signed approval letter (PDF)
                    </span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      disabled={submitting}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setTitleApprovalFile({ name: file.name, file });
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            {canLockTitle && (
              <div className="flex items-center justify-end pt-3 border-t border-border/60">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" className="h-10 gap-2 px-5 bg-amber-600 hover:bg-amber-700 text-white">
                      <Lock className="w-4 h-4" />
                      Lock Research Title
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2 text-amber-800">
                        <Lock className="w-5 h-5 text-amber-600" />
                        Lock Thesis Title?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This will freeze the research topic as:
                        <strong className="block text-foreground mt-2 text-sm italic">
                          "{title}"
                        </strong>
                        <span className="block mt-2">
                          Ensure this matches the official approval letter. Locking is required before uploading the registration letter.
                        </span>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Go Back</AlertDialogCancel>
                      <AlertDialogAction onClick={() => setTitleLocked(true)}>
                        Yes, Lock Title
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </>
        )}

        {/* ── Section C ── */}
        {activeSection === 2 && (
          <>
            <p className="text-xs text-muted-foreground">
              Upload the official university registration letter to formally begin the research period.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Registration Letter</p>
                {registrationFile ? (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-green-600 shrink-0" />
                      <span className="text-sm font-medium text-green-800 truncate">
                        {registrationFile.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                        onClick={() => downloadFile(registrationFile.file)}
                        aria-label="Download registration letter"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs shrink-0"
                        onClick={() => setRegistrationFile(null)}
                        disabled={submitting}
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer group">
                    <UploadCloud className="w-5 h-5 text-muted-foreground group-hover:text-primary mb-1 transition-colors" />
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-primary">
                      Upload Registration Letter (PDF)
                    </span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      disabled={submitting}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setRegistrationFile({ name: file.name, file });
                      }}
                    />
                  </label>
                )}
              </div>
              <div className="flex flex-col justify-between h-full gap-2">
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs font-medium text-amber-800">Locked Title</p>
                  <p className="text-sm text-amber-700 mt-0.5 font-semibold">"{title}"</p>
                </div>
                <Button
                  type="button"
                  disabled={!canConfirmRegistration || submitting}
                  onClick={handleSubmit}
                  className="h-10 gap-2 w-full"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {submitting ? "Submitting..." : "Confirm Registration & Proceed"}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
