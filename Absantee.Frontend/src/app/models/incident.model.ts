export interface IncidentType {
  id: string;
  name: string;
  description: string;
}

export interface Incident {
  id: string;
  incidentType: IncidentType;
  startTime: string;
  endTime?: string;
  severity: string;
  description: string;
  responsibleUserId: string;
  affectedVveIds: string[];
  duration?: string;
}

export interface CreateIncidentDto {
  incidentTypeId: string;
  startTime: string;
  severity: string;
  description: string;
  responsibleUserId: string;
  affectedVveIds: string[];
}

export interface UpdateIncidentDto {
  severity: string;
  description: string;
  endTime?: string;
  affectedVveIds: string[];
}

export interface CreateIncidentTypeDto {
  name: string;
  description: string;
}
