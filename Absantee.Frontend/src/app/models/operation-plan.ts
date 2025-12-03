export interface PlannedOperation {
  taskId?: string;
  notificationId?: string;
  vesselId?: string;
  vesselName?: string;
  dockId?: string;
  craneId?: string;
  staffId?: string;
  storageAreaId?: string;
  startTime?: string;
  endTime?: string;
  operationType?: string;
  delayMinutes?: number;
  numCranesUsed?: number;
  isMultiCrane?: boolean;
}

export interface OperationPlanPayload {
  planName: string;
  planningRunId?: string;
  targetDate: string;
  createdBy: string;
  algorithmUsed: string;
  notes?: string;
  operations: PlannedOperation[];
  createdAt?: string;
}

export interface OperationPlanResponse extends OperationPlanPayload {
  id: string;
  generatedAt?: string;
  status?: string;
}
