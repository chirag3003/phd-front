"use client";

import {
  CheckCircle2,
  Download,
  FileText,
  ThumbsDown,
  ThumbsUp,
  UploadCloud,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn, downloadFile } from "@/lib/utils";

type SeminarOutcome = "satisfactory" | "needs_improvement" | null;

interface PhaseSeminarProps {
  seminarNumber: number;
  isCompleted?: boolean;
  onComplete?: (outcome: "satisfactory") => void;
}

type UploadedFile = { name: string; file: File };

export function PhaseSeminar({
  seminarNumber,
  isCompleted,
  onComplete,
}: PhaseSeminarProps) {
  const [reportFile, setReportFile] = useState<UploadedFile | null>(null);
  const [outcome, setOutcome] = useState<SeminarOutcome>(null);

  const canSubmit = !!reportFile && outcome === "satisfactory";

  if (isCompleted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-800">
              Progress Report Uploaded
            </p>
            <p className="text-xs text-green-600">
              seminar_{seminarNumber}_report.pdf
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <p className="text-sm font-medium text-green-800">
            Outcome: Satisfactory
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Upload */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">
            Progress Report
          </p>
          <p className="text-xs text-muted-foreground">
            Upload the report / presentation for Seminar {seminarNumber}.
          </p>
          {reportFile ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-green-600 shrink-0" />
                <span className="text-sm font-medium text-green-800 truncate">
                  {reportFile.name}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                  onClick={() => downloadFile(reportFile.file)}
                  aria-label="Download report"
                >
                  <Download className="w-3.5 h-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 h-7 text-xs"
                  onClick={() => setReportFile(null)}
                >
                  Change
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-28 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer group">
              <UploadCloud className="w-6 h-6 text-muted-foreground group-hover:text-primary mb-1.5 transition-colors" />
              <span className="text-sm font-medium text-muted-foreground group-hover:text-primary">
                Upload Report / Presentation
              </span>
              <span className="text-xs text-muted-foreground mt-0.5">
                PDF, PPT, PPTX
              </span>
              <input
                type="file"
                accept=".pdf,.ppt,.pptx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setReportFile({ name: file.name, file });
                }}
              />
            </label>
          )}
        </div>

        {/* Right: RAC Decision */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">RAC Decision</p>
          <p className="text-xs text-muted-foreground">
            Record the committee's outcome for this seminar.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOutcome("satisfactory")}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 text-sm font-semibold transition-all h-28",
                outcome === "satisfactory"
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-border bg-background text-muted-foreground hover:border-green-300 hover:bg-green-50/50",
              )}
            >
              <ThumbsUp className="w-6 h-6" />
              Satisfactory
            </button>
            <button
              type="button"
              onClick={() => setOutcome("needs_improvement")}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 text-sm font-semibold transition-all h-28",
                outcome === "needs_improvement"
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-border bg-background text-muted-foreground hover:border-orange-300 hover:bg-orange-50/50",
              )}
            >
              <ThumbsDown className="w-6 h-6" />
              Needs Improvement
            </button>
          </div>
          {outcome === "needs_improvement" && (
            <p className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded-lg p-2">
              Scholar must re-submit the report and present again before
              proceeding.
            </p>
          )}
        </div>
      </div>

      {/* Footer action bar */}
      <div className="flex items-center justify-between pt-2 border-t border-border/60">
        <p className="text-sm text-muted-foreground">
          {!reportFile && !outcome
            ? "Upload report and record the RAC decision to proceed."
            : !reportFile
              ? "Upload the progress report to proceed."
              : outcome === "needs_improvement"
                ? "Resolve the seminar outcome before submitting."
                : !outcome
                  ? "Record the RAC decision to proceed."
                  : "Ready to submit Seminar result."}
        </p>
        <Button
          type="button"
          disabled={!canSubmit}
          onClick={() => canSubmit && onComplete?.("satisfactory")}
          className="h-10 px-5 gap-2 shrink-0"
        >
          <CheckCircle2 className="w-4 h-4" />
          Submit Seminar {seminarNumber}
        </Button>
      </div>
    </div>
  );
}
