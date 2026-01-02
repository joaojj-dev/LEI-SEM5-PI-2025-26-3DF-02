export interface OperationPlan {
  id?: string;
  vvnId: number;
  vesselName?: string;
  craneAssignment: string;
  startTime: string;
  endTime: string;
  staffAssignments: string[];
  status?: string;
  version?: number;
  operations?: PlannedOperation[];
  changeLogs?: ChangeLog[];
  lastModified?: string;
  lastModifiedBy?: string;
}

export interface PlannedOperation {
  operationId: string;
  operationType: string;
  containerId?: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  resourceId?: string;
  assignedStaff?: string[];
  status?: string;
}

export interface ChangeLog {
  id?: string;
  timestamp: string;
  author: string;
  reasonForChange: string;
  changedFields: string[];
  previousValues?: any;
  newValues?: any;
}

export interface UpdateOperationPlanRequest {
  craneAssignment?: string;
  startTime?: string;
  endTime?: string;
  staffAssignments?: string[];
  operationUpdates?: PlannedOperation[];
  reasonForChange: string;
  author: string;
  acknowledgeConflicts?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  inconsistencies: Inconsistency[];
  warnings: string[];
  canProceedWithForce: boolean;
}

export interface Inconsistency {
  type: string;
  severity: string;
  description: string;
  affectedResources: string[];
  relatedVVNs?: string[];
  suggestedAction?: string;
}

