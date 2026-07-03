"use client";

import {
  Award,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, downloadFile } from "@/lib/utils";
import api from "@/lib/api";

interface PhaseDefenseProps {
  scholarId: string;
  isCompleted?: boolean;
  onRefresh?: () => void;
}

type DefenseStep = "presynopsis" | "synopsis" | "thesis" | "awarded";
type UploadedFile = { name: string; file: File };

const STEPS: {
  key: DefenseStep;
  label: string;
  letter: string;
  shortLabel: string;
  description: string;
  uploadKey: string;
  uploadLabel: string;
  acceptTypes: string;
  actionLabel: string;
  requiresPanel: boolean;
}[] = [
  {
    key: "presynopsis",
    letter: "A",
    label: "Step A",
    shortLabel: "Pre-Synopsis",
    description: "Upload the pre-synopsis report for committee review and mark it approved.",
    uploadKey: "presynopsis",
    uploadLabel: "Upload Pre-Synopsis Report",
    acceptTypes: ".pdf",
    actionLabel: "Mark Approved",
    requiresPanel: true,
  },
  {
    key: "synopsis",
    letter: "B",
    label: "Step B",
    shortLabel: "Synopsis",
    description: "Upload the final approved synopsis document.",
    uploadKey: "synopsis",
    uploadLabel: "Upload Final Synopsis",
    acceptTypes: ".pdf",
    actionLabel: "Confirm Synopsis Submitted",
    requiresPanel: true,
  },
  {
    key: "thesis",
    letter: "C",
    label: "Step C",
    shortLabel: "Thesis",
    description: "Upload the complete thesis draft for final review.",
    uploadKey: "thesis",
    uploadLabel: "Upload Thesis Draft",
    acceptTypes: ".pdf",
    actionLabel: "Confirm Thesis Submitted",
    requiresPanel: true,
  },
  {
    key: "awarded",
    letter: "D",
    label: "Step D",
    shortLabel: "Degree",
    description: "After the final viva-voce, mark the degree as officially awarded.",
    uploadKey: "",
    uploadLabel: "",
    acceptTypes: "",
    actionLabel: "Mark Degree Awarded",
    requiresPanel: false,
  },
];

const STEP_ORDER: DefenseStep[] = ["presynopsis", "synopsis", "thesis", "awarded"];

export function PhaseDefense({ scholarId, isCompleted, onRefresh }: PhaseDefenseProps) {
  const [phase4Record, setPhase4Record] = useState<any>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<DefenseStep>>(new Set());
  const [files, setFiles] = useState<Record<string, UploadedFile | null>>({
    presynopsis: null,
    synopsis: null,
    thesis: null,
  });

  const [panelMembers, setPanelMembers] = useState<Record<DefenseStep, string[]>>({
    presynopsis: [""],
    synopsis: [""],
    thesis: [""],
    awarded: [],
  });

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.phases.phase4
      .getByScholarId(scholarId)
      .then((res) => {
        setPhase4Record(res);
        const done = new Set<DefenseStep>();
        if (res.stepA) done.add("presynopsis");
        if (res.stepB) done.add("synopsis");
        if (res.stepC) done.add("thesis");
        if (res.stepD?.markDegreeAwarded) done.add("awarded");
        setCompletedSteps(done);

        setPanelMembers({
          presynopsis: res.stepA?.panelMembers || [""],
          synopsis: res.stepB?.panelMembers || [""],
          thesis: res.stepC?.panelMembers || [""],
          awarded: [],
        });
      })
      .catch((err) => {
        console.log("Phase 4 record does not exist yet", err);
      });
  }, [scholarId]);

  const markStep = async (step: DefenseStep) => {
    try {
      setSubmitting(true);
      if (step === "presynopsis") {
        const file = files.presynopsis;
        if (!file) return;
        const fileUrl = await api.uploads.uploadFile(file.file, "defense");
        const payload = {
          scholarId,
          stepA: {
            progressReportURL: fileUrl,
            panelMembers: panelMembers.presynopsis.filter((m) => m.trim().length > 0),
          },
        };
        let record;
        if (!phase4Record) {
          record = await api.phases.phase4.create(payload);
        } else {
          record = await api.phases.phase4.update(phase4Record._id, {
            stepA: payload.stepA,
          });
        }
        setPhase4Record(record);
        toast.success("Pre-synopsis approved successfully");
      } else if (step === "synopsis") {
        const file = files.synopsis;
        if (!file) return;
        const fileUrl = await api.uploads.uploadFile(file.file, "defense");
        const payload = {
          stepB: {
            progressReportURL: fileUrl,
            panelMembers: panelMembers.synopsis.filter((m) => m.trim().length > 0),
          },
        };
        const record = await api.phases.phase4.update(phase4Record._id, payload);
        setPhase4Record(record);
        toast.success("Synopsis submitted successfully");
      } else if (step === "thesis") {
        const file = files.thesis;
        if (!file) return;
        const fileUrl = await api.uploads.uploadFile(file.file, "defense");
        const payload = {
          stepC: {
            progressReportURL: fileUrl,
            panelMembers: panelMembers.thesis.filter((m) => m.trim().length > 0),
          },
        };
        const record = await api.phases.phase4.update(phase4Record._id, payload);
        setPhase4Record(record);
        toast.success("Thesis draft submitted successfully");
      } else if (step === "awarded") {
        const payload = {
          stepD: {
            markDegreeAwarded: true,
          },
        };
        const record = await api.phases.phase4.update(phase4Record._id, payload);
        setPhase4Record(record);
        toast.success("Degree officially marked as Awarded!");
      }

      setCompletedSteps((prev) => new Set([...prev, step]));
      onRefresh?.();
    } catch (err: any) {
      toast.error(`Failed to update step: ${step}`, {
        description: err.response?.data?.message || err.message || "An error occurred",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isStepDone = (step: DefenseStep) => completedSteps.has(step);

  const setFile = (key: string, value: UploadedFile | null) =>
    setFiles((prev) => ({ ...prev, [key]: value }));

  const addPanelMember = (step: DefenseStep) =>
    setPanelMembers((prev) => ({ ...prev, [step]: [...prev[step], ""] }));

  const removePanelMember = (step: DefenseStep, idx: number) =>
    setPanelMembers((prev) => ({
      ...prev,
      [step]: prev[step].filter((_, i) => i !== idx),
    }));

  const updatePanelMember = (step: DefenseStep, idx: number, val: string) =>
    setPanelMembers((prev) => ({
      ...prev,
      [step]: prev[step].map((m, i) => (i === idx ? val : m)),
    }));

  const hasPanelMember = (step: DefenseStep) =>
    panelMembers[step].some((m) => m.trim().length > 0);

  const activeStepIndex = STEP_ORDER.findIndex((s) => !isStepDone(s));
  const activeStepKey = activeStepIndex >= 0 ? STEP_ORDER[activeStepIndex] : "awarded";

  if (isCompleted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
        {[
          "Pre-Synopsis approved",
          "Final Synopsis submitted",
          "Thesis submitted",
          "Degree awarded",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200"
          >
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <p className="text-sm font-medium text-green-800">{item}</p>
          </div>
        ))}
      </div>
    );
  }

  const activeStep = STEPS.find((s) => s.key === activeStepKey);
  if (!activeStep) return null;

  const currentFile = files[activeStep.uploadKey] ?? null;
  const canConfirm =
    activeStep.key === "awarded"
      ? true
      : !!currentFile && (!activeStep.requiresPanel || hasPanelMember(activeStep.key));

  return (
    <div className="pt-4 space-y-4">
      {/* Horizontal stepper */}
      <div className="flex items-center gap-0">
        {STEPS.map((step, idx) => {
          const done = isStepDone(step.key);
          const active = step.key === activeStepKey;
          const locked = !done && !active;

          return (
            <div key={step.key} className="flex items-center flex-1 min-w-0">
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold border-2 transition-all",
                    done
                      ? "bg-green-500 border-green-500 text-white"
                      : active
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-background border-border text-muted-foreground",
                  )}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : step.letter}
                </div>
                <div className="text-center">
                  <p
                    className={cn(
                      "text-xs font-semibold leading-none",
                      done ? "text-green-600" : active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </p>
                  <p
                    className={cn(
                      "text-xs leading-none mt-0.5 hidden sm:block",
                      locked ? "text-muted-foreground/60" : "text-muted-foreground",
                    )}
                  >
                    {step.shortLabel}
                  </p>
                </div>
              </div>

              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-2 rounded-full transition-colors",
                    isStepDone(STEP_ORDER[idx]) ? "bg-green-400" : "bg-border",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Active step content */}
      <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {activeStep.label}: {activeStep.shortLabel}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{activeStep.description}</p>
        </div>

        {activeStep.key === "awarded" ? (
          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <p className="text-sm text-muted-foreground">
              Ensure all documents are on record before awarding the degree.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  disabled={submitting}
                  className="h-10 px-5 gap-2 shrink-0 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Award className="w-4 h-4" />
                  Mark Degree Awarded
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600" />
                    Confirm Degree Awarded
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will mark the PhD as successfully completed and the degree as awarded. This
                    action is irreversible. Confirm only after the final viva-voce has been
                    completed and the degree officially awarded.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Go Back</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => markStep("awarded")}
                  >
                    Confirm — Degree Awarded
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left: Upload */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Document</p>
                {currentFile ? (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-green-600 shrink-0" />
                      <span className="text-sm font-medium text-green-800 truncate">
                        {currentFile.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                        onClick={() => downloadFile(currentFile.file)}
                        aria-label="Download document"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 h-7 text-xs ml-1"
                        onClick={() => setFile(activeStep.uploadKey, null)}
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
                      {activeStep.uploadLabel}
                    </span>
                    <span className="text-xs text-muted-foreground mt-0.5">PDF</span>
                    <input
                      type="file"
                      accept={activeStep.acceptTypes}
                      className="hidden"
                      disabled={submitting}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          setFile(activeStep.uploadKey, {
                            name: file.name,
                            file,
                          });
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Right: Confirm */}
              <div className="flex flex-col justify-end space-y-2">
                <p className="text-sm font-medium text-foreground">Confirm</p>
                <p className="text-xs text-muted-foreground">
                  Once the document has been reviewed and the panel recorded, confirm to advance to
                  the next step.
                </p>
                <Button
                  type="button"
                  disabled={!canConfirm || submitting}
                  onClick={() => markStep(activeStep.key)}
                  className="h-10 gap-2 w-full"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {submitting ? "Confirming..." : activeStep.actionLabel}
                </Button>
              </div>
            </div>

            {/* Panel Members */}
            <div className="rounded-lg border border-border bg-card p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">Panel Members</p>
                <span className="text-xs text-muted-foreground">At least 1 required</span>
              </div>
              <p className="text-xs text-muted-foreground -mt-1">
                Enter the names of all panel members for this submission.
              </p>
              <div className="space-y-2">
                {panelMembers[activeStep.key].map((member, idx) => (
                  <div key={`panel-${activeStep.key}-${idx}`} className="flex gap-2">
                    <Input
                      type="text"
                      placeholder={`Panel Member ${idx + 1}`}
                      value={member}
                      onChange={(e) => updatePanelMember(activeStep.key, idx, e.target.value)}
                      className="h-10 text-base"
                      disabled={submitting}
                    />
                    {panelMembers[activeStep.key].length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 h-10 w-10 text-muted-foreground hover:text-destructive"
                        onClick={() => removePanelMember(activeStep.key, idx)}
                        disabled={submitting}
                        aria-label="Remove panel member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 mt-1"
                onClick={() => addPanelMember(activeStep.key)}
                disabled={submitting}
              >
                <Plus className="w-4 h-4" />
                Add Member
              </Button>
            </div>
          </div>
        )}
      </div>

      {activeStepIndex < STEPS.length - 1 && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="w-3 h-3" />
          <span>
            {STEPS.length - 1 - activeStepIndex} step
            {STEPS.length - 1 - activeStepIndex > 1 ? "s" : ""} remaining after this
          </span>
        </div>
      )}
    </div>
  );
}
