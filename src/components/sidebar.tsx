"use client";

import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  MenuIcon,
  Users,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Overview & statistics",
    exactMatch: true,
  },
  {
    name: "Scholars",
    href: "/dashboard/scholars",
    icon: Users,
    description: "All PhD scholars",
    exactMatch: false,
  },
  {
    name: "Supervisors",
    href: "/dashboard/supervisors",
    icon: BookOpen,
    description: "Faculty supervisors",
    exactMatch: false,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href: string, exactMatch: boolean) => {
    if (exactMatch) return pathname === href;
    // Scholars page is also active when viewing a scholar detail page
    if (href === "/dashboard/scholars") {
      return (
        pathname === "/dashboard/scholars" ||
        pathname.startsWith("/dashboard/student")
      );
    }
    return pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* ── Logo / Branding ── */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-base font-bold text-foreground tracking-tight">
            MIT-WPU
          </span>
          <span className="text-xs text-muted-foreground font-medium">
            PhD Portal
          </span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Navigation
        </p>
        {navItems.map((item) => {
          const active = isActive(item.href, item.exactMatch);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
            >
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer group",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5 shrink-0",
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground group-hover:text-accent-foreground",
                  )}
                />
                <div className="flex flex-col leading-tight">
                  <span>{item.name}</span>
                  {!active && (
                    <span className="text-xs opacity-60 font-normal">
                      {item.description}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* ── User Footer ── */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-base shrink-0 border border-primary/20">
            DS
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              Dr. Supervisor
            </p>
            <p className="text-xs text-muted-foreground">Supervisor · Admin</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 px-1">
          <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            PhD Management System
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Mobile hamburger button ── */}
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 shadow-md bg-background"
        aria-label={isOpen ? "Close menu" : "Open menu"}
      >
        {isOpen ? (
          <XIcon className="w-5 h-5" />
        ) : (
          <MenuIcon className="w-5 h-5" />
        )}
      </Button>

      {/* ── Mobile overlay ── */}
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-sm w-full h-full border-0 cursor-default"
          onClick={() => setIsOpen(false)}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-screen w-64 bg-card border-r border-border z-40 shadow-sm",
          "transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
