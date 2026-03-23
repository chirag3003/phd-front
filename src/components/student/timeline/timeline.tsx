"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Lock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { TimelineStep } from "@/lib/validators";
import { PhaseCourseWork } from "./phase-course-work";
import { PhaseDefense } from "./phase-defense";
import { PhaseRac } from "./phase-rac";
import { PhaseSeminar } from "./phase-seminar";

interface TimelineProps {
  steps: TimelineStep[];
  studentId: string;
}

function getPhaseComponent(
  step: TimelineStep,
  onComplete: (outcome?: "satisfactory") => void,
) {
  const isCompleted = step.status === "completed";

  if (step.title.includes("Course Work")) {
    return (
      <PhaseCourseWork isCompleted={isCompleted} onComplete={onComplete} />
    );
  }
  if (step.title.includes("RAC")) {
    return <PhaseRac isCompleted={isCompleted} onComplete={onComplete} />;
  }
  if (step.title.includes("Progress Seminar")) {
    const match = step.title.match(/Seminar (\d+)/);
    const seminarNumber = match ? Number.parseInt(match[1], 10) : 1;
    return (
      <PhaseSeminar
        seminarNumber={seminarNumber}
        isCompleted={isCompleted}
        onComplete={(outcome) => onComplete(outcome)}
      />
    );
  }
  if (step.title.includes("Submission") || step.title.includes("Defense")) {
    return <PhaseDefense isCompleted={isCompleted} onComplete={onComplete} />;
  }
  return null;
}

function StepIndicator({
  status,
  index,
}: {
  status: TimelineStep["status"];
  index: number;
}) {
  if (status === "completed") {
    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 text-white shadow-sm border-2 border-green-400 shrink-0 z-10">
        <CheckCircle2 className="w-5 h-5" />
      </div>
    );
  }
  if (status === "active") {
    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-md border-2 border-primary/50 ring-4 ring-primary/20 shrink-0 z-10">
        <span className="text-sm font-bold">{index + 1}</span>
      </div>
    );
  }
  // locked
  return (
    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted text-muted-foreground border-2 border-border shrink-0 z-10">
      <Lock className="w-4 h-4" />
    </div>
  );
}

export function Timeline({ steps: initialSteps }: TimelineProps) {
  const [steps, setSteps] = useState(initialSteps);
  const [expandedId, setExpandedId] = useState<string>(
    () => initialSteps.find((s) => s.status === "active")?.id ?? "",
  );

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  useEffect(() => {
    if (expandedId) {
      // Add a slight delay to allow React state to settle and DOM to update
      const timer = setTimeout(() => {
        const el = document.getElementById(`step-${expandedId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [expandedId]);

  const handleComplete = (stepId: string, outcome?: "satisfactory") => {
    setSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === stepId);
      if (idx === -1) return prev;

      const completedStep = prev[idx];
      const isSeminar = completedStep.title.includes("Progress Seminar");

      const updated: TimelineStep[] = prev.map((s, i) => {
        if (i === idx)
          return {
            ...s,
            status: "completed" as const,
            date: new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
          };
        return s;
      });

      if (isSeminar && outcome === "satisfactory") {
        const seminarMatch = completedStep.title.match(/Seminar (\d+)/);
        const nextNum = seminarMatch
          ? Number.parseInt(seminarMatch[1], 10) + 1
          : 2;
        const defenseIdx = updated.findIndex(
          (s) => s.title.includes("Submission") || s.title.includes("Defense"),
        );
        const newSeminar: TimelineStep = {
          id: `seminar-${nextNum}-${Date.now()}`,
          title: `Phase 3: Progress Seminar ${nextNum}`,
          description: `${nextNum === 2 ? "Second" : nextNum === 3 ? "Third" : `${nextNum}th`} 6-monthly review with RAC committee.`,
          status: "active",
          actions: [
            { label: "Upload Progress Report", type: "upload", isDone: false },
            {
              label: "Seminar Outcome: Satisfactory",
              type: "toggle",
              isDone: false,
            },
          ],
        };
        const insertAt = defenseIdx === -1 ? updated.length : defenseIdx;
        updated.splice(insertAt, 0, newSeminar);
        setExpandedId(newSeminar.id);
      } else {
        const nextIdx = idx + 1;
        if (nextIdx < updated.length) {
          updated[nextIdx] = { ...updated[nextIdx], status: "active" };
        }
        const nextActive = updated.find((s) => s.status === "active");
        if (nextActive) setExpandedId(nextActive.id);
      }

      return updated;
    });
  };

  const toggleExpand = (stepId: string, status: TimelineStep["status"]) => {
    if (status === "locked") return;
    setExpandedId((prev) => (prev === stepId ? "" : stepId));
  };

  return (
    <div className="space-y-4">
      {/* Overall Progress */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-sm">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-foreground">
              Overall Progress
            </span>
            <span className="text-sm font-bold text-primary">
              {completedCount} / {steps.length} phases complete
            </span>
          </div>
          <Progress value={progressPercent} className="h-2.5" />
        </div>
        <span className="text-2xl font-bold text-primary shrink-0">
          {progressPercent}%
        </span>
      </div>

      {/* Timeline steps */}
      <div className="relative">
        {/* Vertical connector line */}
        <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-border -z-0" />

        <div className="space-y-4">
          {steps.map((step, index) => {
            const isOpen = expandedId === step.id;
            const phaseContent = getPhaseComponent(step, (outcome) =>
              handleComplete(step.id, outcome),
            );

            return (
              <div key={step.id} id={`step-${step.id}`} className="relative flex gap-4">
                {/* Step indicator */}
                <div className="shrink-0 mt-4 relative z-10">
                  <StepIndicator status={step.status} index={index} />
                </div>

                {/* Step card — Card is the visual container, not the button */}
                <div className="flex-1 min-w-0">
                  <Card
                    className={cn(
                      "py-0 overflow-hidden transition-all duration-200",
                      step.status === "locked" && "opacity-60",
                      step.status === "active" &&
                        "border-primary/40 shadow-md ring-1 ring-primary/20",
                      step.status === "completed" && "border-green-200",
                      step.status !== "locked" && "hover:shadow-md",
                    )}
                  >
                    {/* Clickable header row — button wraps ONLY the header, not the content */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => toggleExpand(step.id, step.status)}
                          className={cn(
                            "w-full text-left",
                            step.status === "locked" && "cursor-not-allowed",
                          )}
                          aria-disabled={step.status === "locked"}
                          aria-expanded={isOpen}
                        >
                          <div className="flex items-center justify-between px-5 py-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <h3
                                  className={cn(
                                    "font-semibold text-lg leading-tight",
                                    step.status === "active" && "text-primary",
                                    step.status === "completed" &&
                                      "text-foreground",
                                    step.status === "locked" &&
                                      "text-muted-foreground",
                                  )}
                                >
                                  {step.title}
                                </h3>
                                {step.status === "completed" && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Completed
                                  </span>
                                )}
                                {step.status === "active" && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                                    <Circle className="w-3 h-3 fill-current" />
                                    In Progress
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">
                                {step.description}
                              </p>
                              {step.status === "completed" && step.date && (
                                <p className="text-xs text-green-600 font-medium mt-1">
                                  Completed on {step.date}
                                </p>
                              )}
                            </div>
                            {step.status !== "locked" && (
                              <div className="shrink-0 ml-4 text-muted-foreground">
                                {isOpen ? (
                                  <ChevronUp className="w-5 h-5" />
                                ) : (
                                  <ChevronDown className="w-5 h-5" />
                                )}
                              </div>
                            )}
                          </div>
                        </button>
                      </TooltipTrigger>
                      {step.status === "locked" && (
                        <TooltipContent side="right">
                          <p>
                            Complete the previous phase to unlock this step.
                          </p>
                        </TooltipContent>
                      )}
                    </Tooltip>

                    {/* Expanded content — sibling to the button, outside it */}
                    {isOpen && phaseContent && step.status !== "locked" && (
                      <div className="px-5 pb-5 border-t border-border/60 bg-muted/10">
                        {phaseContent}
                      </div>
                    )}

                    {/* Locked state actions preview */}
                    {step.status === "locked" && step.actions && step.actions.length > 0 && (
                      <div className="px-5 pb-4 pt-1">
                        <div className="p-3 rounded-xl border border-dashed border-border bg-muted/30 space-y-2.5">
                          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest pl-1">Upcoming Requirements</p>
                          <div className="space-y-1.5">
                            {step.actions.map((action, i) => (
                              <div key={i} className="flex items-center gap-2.5 opacity-60">
                                <div className="w-5 h-5 rounded-md border border-muted-foreground/40 flex items-center justify-center shrink-0 bg-muted/50">
                                  <Lock className="w-3 h-3 text-muted-foreground" />
                                </div>
                                <span className="text-sm font-medium text-muted-foreground">{action.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
