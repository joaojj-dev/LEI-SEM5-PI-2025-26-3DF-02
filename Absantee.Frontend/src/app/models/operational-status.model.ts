export type OperationalStatus = 'waiting' | 'loading' | 'unloading' | 'loading-unloading';

export interface ContainerSummary {
  containerId: string;
  type: string;
}

export interface VesselOperationalStatus {
  vesselId: number;
  vesselName: string;
  status: OperationalStatus;
  containersToLoad: number;
  containersToUnload: number;
  containersToLoadDetails?: ContainerSummary[];
  containersToUnloadDetails?: ContainerSummary[];
  visitNotificationId?: number;
  estimatedArrival?: string;
  estimatedDeparture?: string;
  dockName?: string;
  lastUpdated: Date;
}

export interface OperationalStatusLegend {
  status: OperationalStatus;
  label: string;
  icon: string;
  description: string;
  color: string;
}
