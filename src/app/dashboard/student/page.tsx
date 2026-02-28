// src/app/dashboard/student/page.tsx
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_STUDENTS } from '@/data/mockData';
import { LifecyclePhase } from '@/data/types';

export default function StudentDirectoryPage() {
  // 1. State for the dropdown filter
  const [filterPhase, setFilterPhase] = useState<LifecyclePhase | 'All'>('All');

  // 2. Logic to filter students
  const filteredStudents = MOCK_STUDENTS.filter((student) => {
    if (filterPhase === 'All') return true;
    return student.currentPhase === filterPhase;
  });

  // 3. Status Color Helper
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
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Directory</h1>
          <p className="text-gray-500 mt-1">
            Manage your {filteredStudents.length} active scholars
          </p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm">
          + Register New Scholar
        </button>
      </header>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex items-center gap-4">
        <span className="text-sm font-medium text-gray-700">Filter by Phase:</span>
        <select 
          className="border-gray-300 border rounded-md text-sm p-2 outline-none"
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

      {/* Student List Table */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Scholar Name</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Current Phase</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredStudents.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{student.fullName}</div>
                  <div className="text-xs text-gray-500">{student.registrationNumber}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                    {student.currentPhase}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className={`p-2 rounded text-sm ${getStatusStyles(student.statusColor)}`}>
                    {student.detailedStatus}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  {/* IMPORTANT: This now needs to link to a dynamic Detail page */}
                  <Link href={`/dashboard/student/${student.id}`}>
                    <button className="text-blue-600 hover:text-blue-900 font-bold text-sm">
                      View Details &rarr;
                    </button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}