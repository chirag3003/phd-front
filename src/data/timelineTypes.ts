export type StepStatus = 'completed' | 'active' | 'locked';

export interface TimelineStep {
  id: string;
  title: string;          // e.g., "Course Work"
  description: string;    // e.g., "Upload marksheet and clear exam"
  status: StepStatus;
  date?: string;          // Completion date (optional)
  
  // What actions are needed inside this step?
  actions?: {
    label: string;        // e.g., "Upload Marksheet"
    type: 'upload' | 'toggle' | 'form';
    isDone: boolean;
  }[];
}