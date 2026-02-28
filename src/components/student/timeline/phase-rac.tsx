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
import { cn, downloadFile } from "@/lib/utils";

interface PhaseRacProps {
  isCompleted?: boolean;
  onComplete?: () => void;
}

type UploadedFile = { name: string; file: File };

const SECTION_LABELS = ["RAC Committee", "Title & Approval", "Registration"];

export function PhaseRac({ isCompleted, onComplete }: PhaseRacProps) {
  // Section A
  const [members, setMembers] = useState<string[]>(["", ""]);
  const [committeeSaved, setCommitteeSaved] = useState(false);

  // Section B
  const [title, setTitle] = useState("");
  const [titleApprovalFile, setTitleApprovalFile] =
    useState<UploadedFile | null>(null);
  const [titleLocked, setTitleLocked] = useState(false);

  // Section C
  const [registrationFile, setRegistrationFile] = useState<UploadedFile | null>(
    null,
  );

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

  // Which section is active (0=A, 1=B, 2=C)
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

  return (
    <div className="pt-4 space-y-4">
      {/* Horizontal stepper tabs */}
      <div className="grid grid-cols-3 gap-2">
        {SECTION_LABELS.map((label, i) => {
          const isDone =
            i === 0 ? committeeSaved : i === 1 ? titleLocked : false;
          const isActive = i === activeSection;
          const isLocked = i > activeSection;
          return (
            <div
              key={label}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors",
                isDone && "bg-green-50 border-green-300 text-green-700",
                isActive &&
                  !isDone &&
                  "bg-primary/10 border-primary/30 text-primary",
                isLocked && "bg-muted/30 border-border text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold shrink-0",
                  isDone && "bg-green-500 text-white",
                  isActive && !isDone && "bg-primary text-primary-foreground",
                  isLocked && "bg-muted text-muted-foreground",
                )}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  ["A", "B", "C"][i]
                )}
              </span>
              <span className="truncate">{label}</span>
              {isLocked && <Lock className="w-3 h-3 shrink-0 ml-auto" />}
            </div>
          );
        })}
      </div>

      {/* Active section content */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        {/* ── Section A ── */}
        {activeSection === 0 && (
          <>
            <p className="text-xs text-muted-foreground">
              Enter the names of all Research Advisory Committee members.
            </p>
            <div className="space-y-2">
              {members.map((member, idx) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: member list has no stable id
                <div key={`member-${idx}`} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder={`Committee Member ${idx + 1}`}
                    value={member}
                    onChange={(e) => handleMemberChange(idx, e.target.value)}
                    className="h-10 text-base"
                  />
                  {members.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0 h-10 w-10 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveMember(idx)}
                      aria-label="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={handleAddMember}
              >
                <Plus className="w-4 h-4" />
                Add Member
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-9"
                onClick={handleSaveCommittee}
                disabled={!members.some((m) => m.trim().length > 0)}
              >
                Save Committee
              </Button>
            </div>
          </>
        )}

        {/* ── Section B ── */}
        {activeSection === 1 && (
          <>
            <p className="text-xs text-muted-foreground">
              Enter the approved research title and upload the approval letter.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title input */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Research Title
                </p>
                <Input
                  id="researchTitle"
                  type="text"
                  placeholder="Enter the complete approved research title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 text-base"
                  disabled={titleLocked}
                />
                {titleLocked && (
                  <Alert className="border-amber-200 bg-amber-50 py-2 px-3">
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    <AlertDescription className="text-amber-800 text-xs ml-1">
                      Title locked: <strong>"{title}"</strong>
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Approval letter upload */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Approval Letter
                </p>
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
                      {!titleLocked && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs shrink-0"
                          onClick={() => setTitleApprovalFile(null)}
                        >
                          Change
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer group">
                    <UploadCloud className="w-5 h-5 text-muted-foreground group-hover:text-primary mb-1 transition-colors" />
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-primary">
                      Upload Title Approval Letter (PDF)
                    </span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          setTitleApprovalFile({ name: file.name, file });
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            {!titleLocked && (
              <div className="flex justify-end pt-1">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      disabled={!canLockTitle}
                      className="h-9 gap-2"
                    >
                      <Lock className="w-4 h-4" />
                      Lock Title
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Lock the Research Title?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently lock the thesis title:{" "}
                        <strong className="text-foreground">"{title}"</strong>.
                        This action cannot be undone.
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
              Upload the official university registration letter to formally
              begin the research period.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Registration Letter
                </p>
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
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          setRegistrationFile({ name: file.name, file });
                      }}
                    />
                  </label>
                )}
              </div>
              <div className="flex flex-col justify-between h-full gap-2">
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs font-medium text-amber-800">
                    Locked Title
                  </p>
                  <p className="text-sm text-amber-700 mt-0.5 font-semibold">
                    "{title}"
                  </p>
                </div>
                <Button
                  type="button"
                  disabled={!canConfirmRegistration}
                  onClick={onComplete}
                  className="h-10 gap-2 w-full"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Registration & Proceed
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
