export interface Dock {
  id?: number;
  name: string;
  location: string;
  length: number;
  depth: number;
  maxDraft: number;
  allowedVesselTypeNames: string[];
  createdTime?: string;
  updatedTime?: string;
}
