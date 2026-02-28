"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Student Detail", href: "/dashboard/student" },
  ];

  return (
    <>
      {/* 1. Mobile Menu Button (Hamburger) */}
      {/* CHANGED: bg-white instead of bg-gray-900, text-gray-800 for visibility */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white text-gray-800 rounded-md shadow-lg border border-gray-200"
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        )}
      </button>

      {/* 2. Overlay (Mobile) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 3. The Sidebar Container */}
      {/* THEME CHANGE: bg-slate-50 (Light) and text-slate-700 (Dark) */}
      <div
        className={`
          fixed top-0 left-0 h-screen w-64 bg-slate-50 border-r border-gray-200 text-slate-700 flex flex-col z-40
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0 
        `}
      >
        {/* Header / Logo Area */}
        {/* MATCHING IMAGE: White background header with border */}
        <div className="h-16 flex items-center px-6 bg-white border-b border-gray-200 shadow-sm">
          <span className="text-xl font-bold text-blue-900">MIT-WPU PhD</span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                  <div
                    className={`
                      block px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200 cursor-pointer
                      ${
                        isActive
                          ? "bg-slate-200 text-slate-900 shadow-inner" // Active: Darker Gray background
                          : "text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm" // Inactive: Hover turns white
                      }
                    `}
                  >
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer Area */}
        <div className="p-4 border-t border-gray-200 bg-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200">
              S
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">Dr. Supervisor</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}