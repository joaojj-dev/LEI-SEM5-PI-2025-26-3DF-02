export interface PlanningRequest {
  startDate: string; // ISO string
  endDate: string;   // ISO string
  resourceIds: string[];
  staffIds: string[];
  constraints?: Record<string, any>;
}
