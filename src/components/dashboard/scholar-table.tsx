"use client";

import { ArrowRight, Clock, Search } from "lucide-react";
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
import { cn, formatPRN, formatRelativeDate, getInitials } from "@/lib/utils";
import {
  type LifecyclePhase,
  PHASE_CONFIG,
  STATUS_COLOR_CONFIG,
  type Student,
  type Supervisor,
} from "@/lib/validators";

const ALL_PHASES: (LifecyclePhase | "All")[] = [
  "All",
  "Course Work",
  "Research (RAC)",
  "Progress Loop",
  "Defense",
];

interface ScholarTableProps {
  students: Student[];
  supervisors?: Supervisor[];
}

export function ScholarTable({ students, supervisors = [] }: ScholarTableProps) {
  const [filterPhase, setFilterPhase] = useState<LifecyclePhase | "All">("All");
  const [filterYear, setFilterYear] = useState<number | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");

  const supervisorMap = new Map(supervisors.map((s) => [s.id, s]));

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
    <div className="space-y-5">
      {/* ── Search + Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search by name or PRN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-[44px] rounded-[12px] text-sm bg-card border-border/80 shadow-sm focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all duration-200"
          />
        </div>

        {/* Year Filter */}
        <Select
          value={filterYear === "All" ? "All" : filterYear.toString()}
          onValueChange={(val) => setFilterYear(val === "All" ? "All" : Number(val))}
        >
          <SelectTrigger className="h-[44px] w-full sm:w-[150px] shrink-0 text-sm rounded-[12px] bg-card border-border/80 shadow-sm">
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
                  "shrink-0 px-4 h-[44px] rounded-[12px] text-sm font-medium border transition-all duration-200 whitespace-nowrap",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                    : "bg-card text-muted-foreground border-border/80 shadow-sm hover:border-primary/40 hover:text-foreground hover:shadow-md",
                )}
              >
                {phase}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="rounded-[18px] border border-border/60 overflow-hidden bg-card shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/50">
                <TableHead className="py-4 pl-6 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-[28%]">
                  Scholar
                </TableHead>
                <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-[15%]">
                  Current Phase
                </TableHead>
                <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-[18%]">
                  Status
                </TableHead>
                <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-[16%]">
                  Supervisor
                </TableHead>
                <TableHead className="py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-[13%]">
                  Last Activity
                </TableHead>
                <TableHead className="py-4 pr-6 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right w-[10%]">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-20 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center">
                        <Search className="w-5 h-5 opacity-40" />
                      </div>
                      <div>
                        <p className="text-base font-medium text-foreground/80">No scholars found</p>
                        <p className="text-sm mt-0.5">
                          Try adjusting your search or filter criteria.
                        </p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((student) => {
                  const phaseConfig = PHASE_CONFIG[student.currentPhase];
                  const statusConfig = STATUS_COLOR_CONFIG[student.statusColor];
                  const supervisor =
                    student.supervisor ??
                    (student.supervisorId
                      ? supervisorMap.get(student.supervisorId)
                      : undefined);
                  return (
                    <TableRow
                      key={student.id}
                      className="cursor-pointer transition-all duration-200 border-b border-border/40 last:border-0 hover:bg-muted/30 group/row"
                    >
                      {/* Scholar details */}
                      <TableCell className="py-5 pl-6">
                        <Link
                          href={`/dashboard/student/${student.id}`}
                          className="flex items-center gap-3.5 group"
                        >
                          {/* Avatar — 44px with gradient bg and soft border */}
                          <div className="flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-primary/15 to-primary/5 text-primary font-bold text-sm shrink-0 border border-primary/10 shadow-sm transition-all duration-200 group-hover:shadow-md group-hover:border-primary/25 group-hover:scale-105">
                            {getInitials(student.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[15px] text-foreground group-hover:text-primary transition-colors duration-200 truncate leading-tight">
                              {student.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 tracking-wide font-mono">
                              {formatPRN(student.registrationNumber)}
                            </p>
                          </div>
                        </Link>
                      </TableCell>

                      {/* Phase badge — refined light blue */}
                      <TableCell className="py-5">
                        <span
                          className={cn(
                            "inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide",
                            phaseConfig.badgeClass,
                          )}
                        >
                          {phaseConfig.label}
                        </span>
                      </TableCell>

                      {/* Status — cleaned up with better label */}
                      <TableCell className="py-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-block w-2 h-2 rounded-full shrink-0 ring-2 ring-white",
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

                      {/* Supervisor — blue name, no icon, "Supervisor" subtitle */}
                      <TableCell className="py-5">
                        {supervisor ? (
                          <Link
                            href={`/dashboard/supervisors/${supervisor.id}`}
                            className="group/sup min-w-0 block"
                          >
                            <p className="text-[15px] font-medium text-blue-600 group-hover/sup:text-blue-800 transition-colors duration-150 truncate leading-tight">
                              {supervisor.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Supervisor
                            </p>
                          </Link>
                        ) : (
                          <div>
                            <p className="text-[15px] font-medium text-amber-600">
                              Not Assigned
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Supervisor
                            </p>
                          </div>
                        )}
                      </TableCell>

                      {/* Last activity — relative timestamps */}
                      <TableCell className="py-5">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0 text-muted-foreground/60" />
                          <span className="text-sm text-muted-foreground">
                            {formatRelativeDate(student.lastActivityDate)}
                          </span>
                        </div>
                      </TableCell>

                      {/* Manage button — enhanced */}
                      <TableCell className="py-5 pr-6 text-right">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 px-4 gap-2 font-medium rounded-[10px] border-border/80 shadow-sm hover:shadow-md hover:border-primary/40 hover:text-primary transition-all duration-200 group/btn"
                        >
                          <Link href={`/dashboard/student/${student.id}`}>
                            Manage
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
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
          <div className="px-6 py-3.5 border-t border-border/40 bg-muted/15 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {filtered.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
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
