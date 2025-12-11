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
  actualBerthTime?: string;
  actualUnberthTime?: string;
  actualPortDeparture?: string;
  actualDeparture?: string;
  berth: string;
  berthTime?: string; // US 4.1.8: Time when vessel was berthed
  craneIds?: string;
  staffIds?: string;
  createdBy: string; // User ID who created the VVE
  createdAt: string;
  lastModifiedAt?: string; // US 4.1.8: Timestamp of last modification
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
  actualBerthTime?: string;
  actualUnberthTime?: string;
  actualPortDeparture?: string;
  actualDeparture?: string;
  berth: string;
  berthTime?: string; // US 4.1.8: Time when vessel was berthed
  craneIds?: string;
  staffIds?: string;
  notes?: string;
}

export interface CompleteVesselVisitExecutionRequest {
  actualUnberthTime: string;
  actualPortDeparture: string;
}
