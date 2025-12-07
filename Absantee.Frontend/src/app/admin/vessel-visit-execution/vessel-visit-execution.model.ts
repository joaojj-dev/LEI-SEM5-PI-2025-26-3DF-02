export interface VesselVisitExecution {
  id: string;
  vveId: string; // VVE-{sequence} format
  vvnId: number; // Reference to Vessel Visit Notification (REQUIRED)
  vesselId: string;
  vesselName: string;
  actualArrival: string;
  actualDeparture?: string;
  berth: string;
  craneIds?: string;
  staffIds?: string;
  createdBy: string; // User ID who created the VVE
  createdAt: string;
  status: string; // In Progress, Completed, Cancelled
  notes?: string;
}

export interface CreateVesselVisitExecutionRequest {
  vvnId: number; // REQUIRED - must reference an approved VVN
  vesselId: string;
  vesselName: string;
  actualArrival: string;
  actualDeparture?: string;
  berth: string;
  craneIds?: string;
  staffIds?: string;
  notes?: string;
}

