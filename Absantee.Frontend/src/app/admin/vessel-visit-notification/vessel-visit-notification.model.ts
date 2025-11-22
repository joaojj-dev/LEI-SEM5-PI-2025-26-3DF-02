export interface CargoContainer {
  containerId: string;
  type: string;
  weightKg: number;
  bay: number;
  row: number;
  tier: number;
}

export interface CrewMember {
  name: string;
  citizenId: string;
  nationality: string;
}

export interface VesselVisitNotificationModel {
  id?: number;
  vesselId: number;
  vesselName?: string;
  representativeId: number;
  preferredDockId: number;
  estimatedArrival: string;
  estimatedDeparture: string;
  status?: string;
  cargoManifest?: { containersToUnload: CargoContainer[]; containersToLoad: CargoContainer[] };
  crewList?: CrewMember[];
  createdAt?: string;
  updatedAt?: string;
}
