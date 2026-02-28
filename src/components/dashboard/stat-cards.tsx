import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Student } from "@/lib/validators";

interface StatCardsProps {
  students: Student[];
  supervisorCount: number;
}

export function StatCards({ students, supervisorCount }: StatCardsProps) {
  const total = students.length;
  const actionRequired = students.filter((s) => s.statusColor === "red").length;
  const onTrack = students.filter((s) => s.statusColor === "green").length;
  const pendingReview = students.filter(
    (s) => s.statusColor === "yellow",
  ).length;

  const stats = [
    {
      title: "Total Scholars",
      value: total,
      description: "Active PhD scholars",
      icon: Users,
      iconClass: "text-primary bg-primary/10",
      valueClass: "text-foreground",
    },
    {
      title: "Supervisors",
      value: supervisorCount,
      description: "Registered supervisors",
      icon: BookOpen,
      iconClass: "text-violet-600 bg-violet-50",
      valueClass: "text-violet-600",
    },
    {
      title: "Action Required",
      value: actionRequired,
      description: "Need your attention",
      icon: AlertCircle,
      iconClass: "text-red-600 bg-red-50",
      valueClass: "text-red-600",
    },
    {
      title: "On Track",
      value: onTrack,
      description: "Progressing normally",
      icon: CheckCircle2,
      iconClass: "text-green-600 bg-green-50",
      valueClass: "text-green-600",
    },
    {
      title: "Pending Review",
      value: pendingReview,
      description: "Awaiting your review",
      icon: Clock,
      iconClass: "text-yellow-600 bg-yellow-50",
      valueClass: "text-yellow-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="py-5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div
                  className={`flex items-center justify-center w-9 h-9 rounded-lg ${stat.iconClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${stat.valueClass}`}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
