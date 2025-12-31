export interface PlannedOperation {
  id?: string;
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
  strategyUsed?: string;
  lastModifiedBy?: string;
  lastModifiedAt?: string;
  lastModificationReason?: string;
}

export interface OperationPlanUpdateRequest {
  planName?: string;
  status?: string;
  notes?: string;
  operations?: PlannedOperation[];
  modificationReason: string;
  modifiedBy?: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  severity: 'Warning' | 'Error';
}

export interface UpdateResponse {
  message: string;
  warnings: ValidationWarning[];
  plan: OperationPlanResponse;
}

export interface ResourceUtilizationQuery {
  fromDate: string;
  toDate: string;
  resourceType?: 'crane' | 'dock' | 'staff' | 'storage';
  resourceId?: string;
}

export interface ResourceOperationDetail {
  operationId: string;
  planId: string;
  planName: string;
  vesselName: string;
  operationType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface ResourceUtilizationData {
  resourceType: string;
  resourceId: string;
  resourceName: string;
  totalAllocatedMinutes: number;
  totalAllocatedHours: number;
  numberOfOperations: number;
  operations: ResourceOperationDetail[];
}

