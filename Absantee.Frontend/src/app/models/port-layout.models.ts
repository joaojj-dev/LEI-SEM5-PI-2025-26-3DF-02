export interface Dock {
  id: string | number;
  name: string;
  location?: string;
  positionX?: number;
  positionY?: number;
  length?: number;
  depth?: number;
  maxDraft?: number;
  maxVessels?: number;
  allowedVesselTypeNames?: string[];
  createdTime?: string;
  updatedTime?: string;
  status?: string;
}

export interface StorageArea {
  id: string | number;
  name: string;
  positionX?: number;
  positionY?: number;
  location?: string;
  capacity?: number;
  currentLoad?: number;
  maxCapacity?: number;
  currentOccupancy?: number;
  type?: string;
  complementaryInfo?: string;
  servedDocks?: number[];
  distancesToDocks?: { [dockName: string]: number };
  status?: string;
}

export interface VesselType {
  id?: string | number;
  name: string;
  capacity?: number;
}

export interface Vessel {
  id: string | number;
  name: string;
  imo?: string;
  imoNumber?: string;
  callSign?: string;
  mmsi?: string;
  type: string;
  operator?: string;
  vesselType?: VesselType;
}

export interface Qualification {
  id: string | number;
  name: string;
  description?: string;
}

export interface Crane {
  id: string | number;
  code?: string;
  name: string;
  kind: string;
  capacity?: number;
  capacityUnit?: string;
  maxCapacity?: number;
  status?: string;
  qualifications?: Qualification[];
}

export interface ObjectUserData {
  data: Dock | StorageArea | Vessel | Crane;
  type: 'dock' | 'storageArea' | 'vessel' | 'crane';
  isClickable: boolean;
}

