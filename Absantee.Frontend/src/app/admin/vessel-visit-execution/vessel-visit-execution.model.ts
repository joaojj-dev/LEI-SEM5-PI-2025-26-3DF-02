export interface ExecutedOperation {
  id?: string;
  plannedOperationId?: string; // Reference to the planned operation
  operationType: string; // LOAD or UNLOAD
  containerId?: string; // Container ID from cargo manifest
  containerType?: string; // Container type
  weightKg?: number; // Container weight
  bay?: number;
  row?: number;
  tier?: number;
  plannedStartTime?: string;
  plannedEndTime?: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: 'planned' | 'started' | 'completed' | 'delayed'; // US 4.1.9
  craneId?: string;
  staffId?: string;
  storageAreaId?: string;
  resourcesUsed?: string;
  delayMinutes?: number;
  notes?: string;
  modifiedBy?: string; // Operator ID who modified the operation
  modifiedAt?: string; // Timestamp of modification
}

export interface VesselVisitExecutionAuditEntry {
  id: string;
  vesselVisitExecutionId: string;
  action: string;
  performedBy: string;
  performedAt: string;
  details?: string;
}

export interface VesselVisitExecution {
  id: string;
  vveId: string; // VVE-{sequence} format
  vvnId: number; // Reference to Vessel Visit Notification (REQUIRED)
  vesselId: string;
  vesselName: string;
  plannedArrival?: string;
  plannedDeparture?: string;
  actualArrival: string;
  actualDeparture: string;
  actualPortDeparture?: string; // US4.1.11: Actual time vessel exited port limits
  actualBerthTime?: string; // US 4.1.8: Actual time vessel berthed at dock
  actualUnberthTime?: string; // US 4.1.8: Actual time vessel unberthed from dock
  berth: string;
  createdBy: string; // User ID who created the VVE
  createdAt: string;
  lastModifiedAt?: string; // US 4.1.8: Timestamp of last modification
  lastModifiedBy?: string; // US 4.1.9: User who last modified the VVE
  status: string; // In Progress, Completed, Cancelled
  notes?: string;
  executedOperations?: ExecutedOperation[]; // US 4.1.9: Operations execution tracking
  auditTrail?: VesselVisitExecutionAuditEntry[];

  // Metrics (returned by summary endpoint)
  totalTurnaroundMinutes?: number | null;
  berthOccupancyMinutes?: number | null;
  waitingForBerthMinutes?: number | null;
  arrivalDelayMinutes?: number | null;
  departureDelayMinutes?: number | null;
  operationsDelayMinutes?: number | null;
}

export interface CreateVesselVisitExecutionRequest {
  vvnId: number; // REQUIRED - must reference an approved VVN
  vesselId: string;
  vesselName: string;
  plannedArrival?: string;
  plannedDeparture?: string;
  actualArrival: string;
  actualDeparture: string;
  berth: string;
  notes?: string;
}

export interface CompleteVesselVisitExecutionRequest {
  actualUnberthTime: string;
  actualPortDeparture: string;
}
