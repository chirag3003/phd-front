import { Student } from './types';

export const MOCK_STUDENTS: Student[] = [
  {
    id: '1',
    fullName: 'Arjun Mehta',
    registrationNumber: 'PRN-2024-001',
    batchYear: 2024,
    currentPhase: 'Course Work',
    detailedStatus: 'Pending: Upload Marksheet',
    statusColor: 'red',
    lastActivityDate: '2025-08-10',
  },
  {
    id: '2',
    fullName: 'Sneha Patil',
    registrationNumber: 'PRN-2023-045',
    batchYear: 2023,
    currentPhase: 'Research (RAC)',
    detailedStatus: 'RAC Formed, Title Approved',
    statusColor: 'green',
    lastActivityDate: '2025-08-12',
  },
  {
    id: '3',
    fullName: 'Rohan Das',
    registrationNumber: 'PRN-2022-012',
    batchYear: 2022,
    currentPhase: 'Progress Loop',
    detailedStatus: 'Due: Progress Seminar 2',
    statusColor: 'red',
    lastActivityDate: '2025-07-20',
  },
  {
    id: '4',
    fullName: 'Priya Singh',
    registrationNumber: 'PRN-2021-099',
    batchYear: 2021,
    currentPhase: 'Defense',
    detailedStatus: 'Review: Presynopsis Submitted',
    statusColor: 'yellow',
    lastActivityDate: '2025-08-13',
  },
];