"use client";

import { ExternalLink, Search, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import type { Supervisor } from "@/lib/validators";

interface SupervisorTableProps {
  supervisors: Supervisor[];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export function SupervisorTable({ supervisors }: SupervisorTableProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return supervisors;
    return supervisors.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.department ?? "").toLowerCase().includes(q) ||
        (s.designation ?? "").toLowerCase().includes(q),
    );
  }, [supervisors, search]);

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search supervisors…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-11 text-base"
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="text-sm font-semibold min-w-[200px]">
                Supervisor
              </TableHead>
              <TableHead className="text-sm font-semibold min-w-[160px]">
                Department
              </TableHead>
              <TableHead className="text-sm font-semibold min-w-[160px]">
                Designation
              </TableHead>
              <TableHead className="text-sm font-semibold min-w-[260px]">
                Areas of Interest
              </TableHead>
              <TableHead className="text-sm font-semibold text-center min-w-[100px]">
                <span className="flex items-center justify-center gap-1">
                  <Users className="h-4 w-4" />
                  Scholars
                </span>
              </TableHead>
              <TableHead className="text-sm font-semibold min-w-[80px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground py-12 text-base"
                >
                  No supervisors found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((sup) => (
                <TableRow key={sup.id} className="hover:bg-slate-50/70">
                  {/* Name + Avatar */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarFallback className="bg-indigo-100 text-indigo-700 font-semibold text-sm">
                          {getInitials(sup.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-gray-900 text-base leading-tight">
                        {sup.name}
                      </span>
                    </div>
                  </TableCell>

                  {/* Department */}
                  <TableCell className="text-sm text-gray-700">
                    {sup.department ?? (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>

                  {/* Designation */}
                  <TableCell>
                    {sup.designation ? (
                      <Badge variant="secondary" className="text-xs">
                        {sup.designation}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>

                  {/* Areas of Interest */}
                  <TableCell className="text-sm text-gray-700 max-w-xs">
                    <span className="line-clamp-2">{sup.areasOfInterest}</span>
                  </TableCell>

                  {/* Assigned students count */}
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-sm">
                      {sup.assignedStudents.length}
                    </span>
                  </TableCell>

                  {/* Action */}
                  <TableCell>
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                    >
                      <Link href={`/dashboard/supervisors/${sup.id}`}>
                        <ExternalLink className="h-4 w-4" />
                        View
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Showing {filtered.length} of {supervisors.length} supervisor
          {supervisors.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
