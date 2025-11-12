export interface StorageArea {
  id?: number;
  name: string;
  type?: string;
  location?: string;
  maxCapacity?: number;
  currentOccupancy?: number;
  servedDocks?: number[];
  distancesToDocks?: { [key: string]: number };
  complementaryInfo?: string;
}
