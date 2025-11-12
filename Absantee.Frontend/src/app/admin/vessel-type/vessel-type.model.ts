export interface VesselType {
  id?: number;
  name: string;
  description?: string;
  capacity?: number;
  maxNumberOfRows?: number;
  maxNumberOfBays?: number;
  maxNumberOfTiers?: number;
  size?: number;
  minDockLength?: number;
  maxSTSNumber?: number;
  volumeOfContainers?: number;
  maxTEUCapacity?: number;
}
