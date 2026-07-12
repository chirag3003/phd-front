"use client";

import { CheckCircle2, Download, FileText, UploadCloud } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { downloadFile } from "@/lib/utils";
import api from "@/lib/api";

interface PhaseCourseWorkProps {
  scholarId: string;
  isCompleted?: boolean;
  onRefresh?: () => void;
}

type UploadedFile = { name: string; file: File };

export function PhaseCourseWork({
  scholarId,
  isCompleted,
  onRefresh,
}: PhaseCourseWorkProps) {
  const [marksheetFile, setMarksheetFile] = useState<UploadedFile | null>(null);
  const [examCleared, setExamCleared] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canProceed = !!marksheetFile && examCleared;

  if (isCompleted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-800">
              Marksheet Uploaded
            </p>
            <p className="text-xs text-green-600">course_work_marksheet.pdf</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm font-medium text-green-800">
            Course Work Exam Cleared
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!marksheetFile) return;
    try {
      setSubmitting(true);
      const marksheetUrl = await api.uploads.uploadFile(marksheetFile.file, "marksheets");
      await api.phases.phase1.create({
        scholarId,
        markSheetURL: marksheetUrl,
        submissionDate: new Date().toISOString(),
        status: "approved",
      });
      toast.success("Coursework phase approved!");
      onRefresh?.();
    } catch (err: any) {
      toast.error("Failed to submit coursework details", {
        description: err.response?.data?.message || err.message || "An error occurred",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-4 space-y-4">
      {/* Two-column panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Upload */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Marksheet</p>
          <p className="text-xs text-muted-foreground">
            Upload the official course work marksheet PDF.
          </p>
          {marksheetFile ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-green-600 shrink-0" />
                <span className="text-sm font-medium text-green-800 truncate">
                  {marksheetFile.name}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                  onClick={() => downloadFile(marksheetFile.file)}
                  aria-label="Download marksheet"
                >
                  <Download className="w-3.5 h-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 h-7 text-xs"
                  onClick={() => setMarksheetFile(null)}
                  disabled={submitting}
                >
                  Change
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-28 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer group">
              <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary mb-1.5 transition-colors" />
              <span className="text-sm font-medium text-muted-foreground group-hover:text-primary">
                Click to upload
              </span>
              <span className="text-xs text-muted-foreground mt-0.5">
                PDF, max 10 MB
              </span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                disabled={submitting}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setMarksheetFile({ name: file.name, file });
                }}
              />
            </label>
          )}
        </div>

        {/* Right: Exam status toggle */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Exam Status</p>
          <p className="text-xs text-muted-foreground">
            Confirm the scholar has cleared all course work exams.
          </p>
          <div
            role="button"
            tabIndex={0}
            className={`flex items-center justify-between p-4 rounded-xl border-2 transition-colors cursor-pointer h-28 w-full text-left ${
              examCleared
                ? "border-green-400 bg-green-50"
                : "border-border bg-muted/20"
            }`}
            onClick={() => setExamCleared((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setExamCleared((v) => !v);
              }
            }}
          >
            <div>
              <p
                className={`text-base font-semibold ${examCleared ? "text-green-800" : "text-foreground"}`}
              >
                Course Work Exam
              </p>
              <p
                className={`text-sm mt-0.5 ${examCleared ? "text-green-600" : "text-muted-foreground"}`}
              >
                {examCleared ? "Confirmed cleared" : "Not yet confirmed"}
              </p>
            </div>
            <Switch
              checked={examCleared}
              onCheckedChange={setExamCleared}
              aria-label="Course work exam cleared"
              disabled={submitting}
            />
          </div>
        </div>
      </div>

      {/* Footer action bar */}
      <div className="flex items-center justify-between pt-2 border-t border-border/60">
        <p className="text-sm text-muted-foreground">
          {!marksheetFile && !examCleared
            ? "Upload marksheet and confirm exam status to proceed."
            : !marksheetFile
              ? "Upload the marksheet to proceed."
              : !examCleared
                ? "Confirm exam status to proceed."
                : "Ready to proceed to Phase 2."}
        </p>
        <Button
          type="button"
          disabled={!canProceed || submitting}
          onClick={handleSubmit}
          className="h-10 px-5 gap-2 shrink-0"
        >
          <CheckCircle2 className="w-4 h-4" />
          {submitting ? "Submitting..." : "Proceed to Phase 2"}
        </Button>
      </div>
    </div>
  );
}
