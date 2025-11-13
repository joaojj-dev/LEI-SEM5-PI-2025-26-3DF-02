export interface PhysicalResource {
  id?: number;
  code?: string;
  description?: string;
  kind?: string;
  operationalCapacityValue?: number;
  operationalCapacityUnit?: string;
  assignedArea?: string | null;
  status?: string;
  setupTimeMinutes?: number | null;
  qualificationRequirements?: number[];
}

