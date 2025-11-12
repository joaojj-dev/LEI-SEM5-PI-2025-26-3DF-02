export interface Staff {
  id?: number;
  mecanographicNumber?: string;
  shortName: string;
  email?: string;
  phone?: string;
  qualificationIds?: number[];
  qualificationNames?: string[];
  qualificationNamesString?: string;
  operationalWindow?: any;
  status?: string;
  organizationId?: number;
}
