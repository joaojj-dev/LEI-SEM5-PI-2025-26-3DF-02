export interface VesselVisitExecution {
  id: string;
  vveId: string; // VVE-{sequence} format
  vvnId: number; // Reference to Vessel Visit Notification (REQUIRED)
  vesselId: string;
  vesselName: string;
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
