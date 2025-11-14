export interface ScheduledTask {
  taskId: string;
  resourceId: string;
  staffId: string;
  startTime: string;
  endTime: string;
  description?: string;
}
