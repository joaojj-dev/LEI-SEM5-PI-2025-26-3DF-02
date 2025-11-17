export interface PlanningRequest {
  startDate: string;
  endDate: string;
  vesselArrivals: VesselArrivalDto[];
  dockIds: number[];
  craneIds: string[];
  storageAreaIds: number[];
  staffIds: string[];
  constraints?: Record<string, any>;
}

export interface VesselArrivalDto {
  vesselId: number;
  arrivalTime: string;
  desiredDepartureTime: string;
  operations: CargoOperationDto[];
}

export interface CargoOperationDto {
  operationType: 'Loading' | 'Unloading';
  estimatedDuration: number;
  storageAreaId: number;
}
