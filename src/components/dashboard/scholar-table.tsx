"use client";

import { ArrowRight, CalendarDays, Search, UserCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUPERVISOR_REGISTRY } from "@/data/mockData";
import { cn } from "@/lib/utils";
import {
  type LifecyclePhase,
  PHASE_CONFIG,
  STATUS_COLOR_CONFIG,
  type Student,
} from "@/lib/validators";

const ALL_PHASES: (LifecyclePhase | "All")[] = [
  "All",
  "Course Work",
  "Research (RAC)",
  "Progress Loop",
  "Thesis Submission",
  "Defense",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface ScholarTableProps {
  students: Student[];
}

export function ScholarTable({ students }: ScholarTableProps) {
  const [filterPhase, setFilterPhase] = useState<LifecyclePhase | "All">("All");
  const [filterYear, setFilterYear] = useState<number | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");

  const uniqueYears = Array.from(
    new Set(students.map((s) => s.batchYear))
  ).sort((a, b) => b - a);

  const filtered = students.filter((student) => {
    const matchesPhase =
      filterPhase === "All" || student.currentPhase === filterPhase;
    const matchesSearch =
      searchQuery.trim() === "" ||
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.registrationNumber
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesYear = filterYear === "All" || student.batchYear === filterYear;
    return matchesPhase && matchesSearch && matchesYear;
  });

  return (
    <div className="space-y-4">
      {/* ── Search + Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search by name or PRN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-11 text-base"
          />
        </div>

        {/* Year Filter */}
        <Select
          value={filterYear === "All" ? "All" : filterYear.toString()}
          onValueChange={(val) => setFilterYear(val === "All" ? "All" : Number(val))}
        >
          <SelectTrigger className="h-11 w-full sm:w-[140px] shrink-0 text-base">
            <SelectValue placeholder="Batch Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Years</SelectItem>
            {uniqueYears.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Phase filter chips — scrollable on mobile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0">
          {ALL_PHASES.map((phase) => {
            const isSelected = filterPhase === phase;
            return (
              <button
                key={phase}
                type="button"
                onClick={() => setFilterPhase(phase as LifecyclePhase | "All")}
                className={cn(
                  "shrink-0 px-4 h-10 rounded-full text-sm font-medium border transition-all duration-150 whitespace-nowrap",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
                )}
              >
                {phase}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="rounded-xl border border-border overflow-hidden bg-card shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="py-4 text-sm font-semibold text-foreground w-[30%]">
                  Scholar
                </TableHead>
                <TableHead className="py-4 text-sm font-semibold text-foreground w-[18%]">
                  Current Phase
                </TableHead>
                <TableHead className="py-4 text-sm font-semibold text-foreground w-[22%]">
                  Status
                </TableHead>
                <TableHead className="py-4 text-sm font-semibold text-foreground w-[16%]">
                  Supervisor
                </TableHead>
                <TableHead className="py-4 text-sm font-semibold text-foreground w-[10%]">
                  Last Activity
                </TableHead>
                <TableHead className="py-4 pr-6 text-sm font-semibold text-foreground text-right w-[8%]">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-16 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-8 h-8 opacity-30" />
                      <p className="text-base font-medium">No scholars found</p>
                      <p className="text-sm">
                        Try adjusting your search or filter.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((student) => {
                  const phaseConfig = PHASE_CONFIG[student.currentPhase];
                  const statusConfig = STATUS_COLOR_CONFIG[student.statusColor];
                  const supervisor = student.supervisorId
                    ? SUPERVISOR_REGISTRY.get(student.supervisorId)
                    : undefined;
                  return (
                    <TableRow
                      key={student.id}
                      className={cn(
                        "cursor-pointer transition-colors border-b border-border/60 last:border-0",
                        statusConfig.rowClass,
                      )}
                    >
                      {/* Scholar details */}
                      <TableCell className="py-4 pl-6">
                        <Link
                          href={`/dashboard/student/${student.id}`}
                          className="flex items-center gap-3 group"
                        >
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0 border border-primary/15">
                            {getInitials(student.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-base text-foreground group-hover:text-primary transition-colors truncate">
                              {student.fullName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {student.registrationNumber} ·{" "}
                              {student.department}
                            </p>
                          </div>
                        </Link>
                      </TableCell>

                      {/* Phase badge */}
                      <TableCell className="py-4">
                        <span
                          className={cn(
                            "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border",
                            phaseConfig.badgeClass,
                          )}
                        >
                          {phaseConfig.label}
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-block w-2.5 h-2.5 rounded-full shrink-0",
                              statusConfig.dotClass,
                            )}
                          />
                          <span
                            className={cn(
                              "text-sm font-medium",
                              statusConfig.textClass,
                            )}
                          >
                            {student.detailedStatus}
                          </span>
                        </div>
                      </TableCell>

                      {/* Supervisor */}
                      <TableCell className="py-4">
                        {supervisor ? (
                          <Link
                            href={`/dashboard/supervisors/${supervisor.id}`}
                            className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 hover:underline font-medium min-w-0"
                          >
                            <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{supervisor.name}</span>
                          </Link>
                        ) : (
                          <span className="text-sm text-muted-foreground italic">
                            Unassigned
                          </span>
                        )}
                      </TableCell>

                      {/* Last activity */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                          {student.lastActivityDate}
                        </div>
                      </TableCell>

                      {/* Manage button */}
                      <TableCell className="py-4 pr-6 text-right">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 gap-1.5 font-medium"
                        >
                          <Link href={`/dashboard/student/${student.id}`}>
                            Manage
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {filtered.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {students.length}
              </span>{" "}
              scholars
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
