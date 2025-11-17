export interface PlanningResponse {
  planId?: string;
  generatedAt?: string;
  status: string;
  message?: string;
  totalDelay?: number;
  schedule: Array<{
    taskId: string;
    vesselId: number;
    dockId: number;
    craneId: string;
    staffId: string;
    startTime: string;
    endTime: string;
    operationType: string;
  }>;
}
