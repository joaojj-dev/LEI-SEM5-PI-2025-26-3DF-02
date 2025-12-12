export interface IncidentType {
  id: string;
  code: string;
  name: string;
  severity: string;
  description?: string;
  parentIncidentTypeId?: string | null;
}

export interface IncidentTypeRequest {
  code: string;
  name: string;
  severity?: string;
  description?: string;
  parentIncidentTypeId?: string | null;
}

export interface IncidentTypeUpdateRequest {
  code?: string;
  name?: string;
  severity?: string;
  description?: string;
  parentIncidentTypeId?: string | null;
}
