export interface ScheduledTask {
  taskId: string;
  resourceId: string;
  staffId: string;
  startTime: string;   // ISO string
  endTime: string;     // ISO string
  description?: string;
}

export interface PlanningResponse {
  planId: string;
  tasks: ScheduledTask[];
  generatedAt: string; // ISO string
  status: string;      // "Success" | "Failed"
  message?: string;
}
