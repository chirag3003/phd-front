import { TimelineStep } from './timelineTypes';

export const MOCK_TIMELINE: TimelineStep[] = [
  {
    id: '1',
    title: 'Phase 1: Course Work',
    description: 'Complete mandatory coursework and clear exams.',
    status: 'completed',
    date: '10 Aug 2024',
    actions: [
      { label: 'Upload Marksheet', type: 'upload', isDone: true },
      { label: 'Course Work Exam Cleared', type: 'toggle', isDone: true },
    ]
  },
  {
    id: '2',
    title: 'Phase 2: RAC & Registration',
    description: 'Form the committee and finalize the research topic.',
    status: 'active', // This is the CURRENT phase
    actions: [
      { label: 'Form RAC Committee', type: 'form', isDone: true },
      { label: 'Finalize Title', type: 'upload', isDone: false }, // Stuck here
      { label: 'Upload Registration Letter', type: 'upload', isDone: false },
    ]
  },
  {
    id: '3',
    title: 'Phase 3: Progress Seminar 1',
    description: 'First 6-monthly review.',
    status: 'locked',
    actions: [
      { label: 'Upload Progress Report', type: 'upload', isDone: false },
      { label: 'Seminar Outcome: Satisfactory', type: 'toggle', isDone: false },
    ]
  },
  {
    id: '4',
    title: 'Phase 4: Pre-Synopsis',
    description: 'Submission of final draft before thesis.',
    status: 'locked',
    actions: []
  }
];