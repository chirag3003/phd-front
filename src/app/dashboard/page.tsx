"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_STUDENTS } from '@/data/mockData';
import { LifecyclePhase } from '@/data/types';

export default function DashboardPage() {
  // 1. State for the dropdown filter
  const [filterPhase, setFilterPhase] = useState<LifecyclePhase | 'All'>('All');

  // 2. Logic to filter students based on the selection
  const filteredStudents = MOCK_STUDENTS.filter((student) => {
    if (filterPhase === 'All') return true;
    return student.currentPhase === filterPhase;
  });

  // 3. Helper function for styling the "Status" column
  const getStatusStyles = (color: string) => {
    switch (color) {
      case 'red': return 'bg-red-50 text-red-700 border-l-4 border-red-500';
      case 'green': return 'bg-green-50 text-green-700 border-l-4 border-green-500';
      case 'yellow': return 'bg-yellow-50 text-yellow-700 border-l-4 border-yellow-500';
      default: return 'bg-gray-50 text-gray-700 border-l-4 border-gray-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* --- Header Section --- */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Supervisor Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Overview of {filteredStudents.length} active scholars
          </p>
        </div>
        
        {/* New Scholar Button */}
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2">
          <span>+</span> Register New Scholar
        </button>
      </header>

      {/* --- Filter Bar --- */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex items-center gap-4">
        <span className="text-sm font-medium text-gray-700">Filter by Phase:</span>
        <select 
          className="border-gray-300 border rounded-md text-sm p-2 focus:ring-2 focus:ring-blue-500 outline-none"
          value={filterPhase}
          onChange={(e) => setFilterPhase(e.target.value as LifecyclePhase | 'All')}
        >
          <option value="All">All Phases</option>
          <option value="Course Work">Course Work</option>
          <option value="Research (RAC)">Research (RAC)</option>
          <option value="Progress Loop">Progress Loop</option>
          <option value="Defense">Defense</option>
        </select>
      </div>

      {/* --- The Data Table --- */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Scholar Details</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Phase</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status & Action Item</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  
                  {/* Column 1: Scholar Info */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                        {student.fullName.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{student.fullName}</div>
                        <div className="text-xs text-gray-500">{student.registrationNumber}</div>
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Phase Badge */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                      {student.currentPhase}
                    </span>
                  </td>

                  {/* Column 3: Detailed Status (Color Coded) */}
                  <td className="px-6 py-4">
                    <div className={`p-3 rounded-md text-sm ${getStatusStyles(student.statusColor)}`}>
                      <p className="font-semibold">{student.detailedStatus}</p>
                      <p className="text-xs opacity-75 mt-1">Last active: {student.lastActivityDate}</p>
                    </div>
                  </td>

                  {/* Column 4: Manage Button */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <Link href="/dashboard/student">
                      <button className="text-blue-600 hover:text-blue-900 font-medium text-sm border border-blue-200 hover:bg-blue-50 px-4 py-2 rounded-md transition-all">
                        Manage &rarr;
                      </button>
                    </Link>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Empty State Handling */}
        {filteredStudents.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No scholars found in this phase.
          </div>
        )}
      </div>
    </div>
  );
}