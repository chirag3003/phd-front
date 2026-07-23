"use client";

import { BookOpen, Globe, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Supervisor } from "@/lib/validators";

interface SupervisorCardProps {
  supervisor: Supervisor;
  /** If true, renders a compact inline version (for student-header embedding) */
  compact?: boolean;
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

export function SupervisorCard({
  supervisor,
  compact = false,
}: SupervisorCardProps) {
  const initials = getInitials(supervisor.name);

  if (compact) {
    return (
      <div className="flex items-center gap-4">
        <Avatar className="h-12 w-12 shrink-0">
          <AvatarFallback className="bg-gradient-to-br from-primary/15 to-primary/5 text-primary font-semibold text-base border border-primary/10">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href={`/dashboard/supervisors/${supervisor.id}`}
              className="text-[15px] font-semibold text-blue-600 hover:text-blue-800 transition-colors duration-150 leading-tight"
            >
              {supervisor.name}
            </Link>
            {supervisor.designation && (
              <Badge variant="secondary" className="text-[11px] font-medium px-2 py-0.5 rounded-md">
                {supervisor.designation}
              </Badge>
            )}
          </div>
          {supervisor.department && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {supervisor.department}
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-0.5">
            {supervisor.email}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        {/* Header row */}
        <div className="flex items-start gap-5">
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold text-xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-gray-900 leading-snug">
              {supervisor.name}
            </h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {supervisor.designation && (
                <Badge variant="secondary">{supervisor.designation}</Badge>
              )}
              {supervisor.department && (
                <span className="text-sm text-muted-foreground">
                  {supervisor.department}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Details grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
            <a
              href={`mailto:${supervisor.email}`}
              className="hover:underline truncate"
            >
              {supervisor.email}
            </a>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
            <span>{supervisor.contactNumber}</span>
          </div>
          {supervisor.website && (
            <div className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
              <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
              <a
                href={supervisor.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline text-indigo-600 truncate"
              >
                {supervisor.website}
              </a>
            </div>
          )}
          {supervisor.areasOfInterest && (
            <div className="flex items-start gap-2 text-sm text-gray-700 sm:col-span-2">
              <BookOpen className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <span>{supervisor.areasOfInterest}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
