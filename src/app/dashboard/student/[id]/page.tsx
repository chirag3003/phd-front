"use client";

import React, { useState } from 'react';
import { MOCK_TIMELINE } from '@/data/mockTimeline';
import { TimelineStep } from '@/data/timelineTypes';

export default function StudentDetailPage({ params }: { params: { id: string } }) {
  // State to track which accordion item is open
  // Default to the first "active" step found in mock data
  const [openStepId, setOpenStepId] = useState<string>('2'); 

  // Toggle Logic
  const toggleStep = (stepId: string, status: string) => {
    if (status === 'locked') return; // Cannot open locked steps
    setOpenStepId(openStepId === stepId ? '' : stepId);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      
      {/* --- 1. Static Header (Student Info) --- */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Arjun Mehta</h1>
          <div className="flex gap-4 mt-2 text-sm text-gray-500">
            <span>ID: <span className="font-medium text-gray-900">PRN-2024-001</span></span>
            <span>•</span>
            <span>Batch: <span className="font-medium text-gray-900">2024</span></span>
            <span>•</span>
            <span>Dept: <span className="font-medium text-gray-900">Computer Science</span></span>
          </div>
        </div>
        <div className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-semibold rounded-full border border-blue-200">
          Status: Phase 2 Active
        </div>
      </div>

      
      <div className="relative">
       
        <div className="absolute left-8 top-4 bottom-4 w-0.5 bg-gray-200 -z-10"></div>

        <div className="space-y-6">
          {MOCK_TIMELINE.map((step) => {
            const isOpen = openStepId === step.id;
            
            return (
              <div key={step.id} className="relative pl-20">
                
               
                <div 
                  className={`absolute left-4 top-0 w-8 h-8 rounded-full flex items-center justify-center border-2 bg-white z-10 transition-colors
                    ${step.status === 'completed' ? 'border-green-500 text-green-500' : ''}
                    ${step.status === 'active' ? 'border-blue-600 text-blue-600 shadow-md ring-4 ring-blue-50' : ''}
                    ${step.status === 'locked' ? 'border-gray-300 text-gray-300' : ''}
                  `}
                >
                  {step.status === 'completed' ? (
                    // Checkmark Icon
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    // Number Icon
                    <span className="text-sm font-bold">{step.id}</span>
                  )}
                </div>

                
                <div 
                  onClick={() => toggleStep(step.id, step.status)}
                  className={`
                    bg-white rounded-lg border transition-all duration-200 overflow-hidden
                    ${step.status === 'locked' ? 'opacity-60 cursor-not-allowed border-gray-100' : 'cursor-pointer hover:shadow-md'}
                    ${step.status === 'active' ? 'border-blue-500 shadow-sm' : 'border-gray-200'}
                  `}
                >
                  
                  <div className="p-5 flex justify-between items-center bg-white">
                    <div>
                      <h3 className={`font-bold text-lg ${step.status === 'active' ? 'text-blue-700' : 'text-gray-800'}`}>
                        {step.title}
                      </h3>
                      <p className="text-sm text-gray-500">{step.description}</p>
                    </div>
                    
                    <div className="text-sm text-gray-400">
                      {step.status === 'completed' && step.date}
                      {step.status === 'locked' && (
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                      )}
                    </div>
                  </div>

                  
                  {isOpen && step.actions && (
                    <div className="px-5 pb-5 pt-0 border-t border-gray-100 bg-gray-50/50">
                      <div className="mt-4 space-y-3">
                        {step.actions.map((action, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md">
                            <span className={`text-sm font-medium ${action.isDone ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                              {action.label}
                            </span>
                            
                            {/* Action Button Logic */}
                            {action.isDone ? (
                              <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Done</span>
                            ) : (
                              <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition-colors">
                                {action.type === 'upload' ? 'Upload File' : 'Action'}
                              </button>
                            )}
                          </div>
                        ))}
                        
                        {/* Save Button */}
                        <div className="pt-2 text-right">
                          <button className="text-sm text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded shadow-sm">
                             Complete Phase &rarr;
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}