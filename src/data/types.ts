export type LifecyclePhase = 
  | 'Course Work' 
  | 'Research (RAC)' 
  | 'Progress Loop' 
  | 'Thesis Submission' 
  | 'Defense';

export type StatusColor = 'red' | 'green' | 'gray' | 'yellow';

export interface Student {
  id: string;
  fullName: string;
  registrationNumber: string;
  batchYear: number;
  currentPhase: LifecyclePhase;
  detailedStatus: string;
  statusColor: StatusColor;
  lastActivityDate: string;
}