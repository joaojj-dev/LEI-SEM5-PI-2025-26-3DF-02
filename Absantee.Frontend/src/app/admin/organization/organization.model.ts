export interface RepresentativeRef {
  id?: number;
  name: string;
  citizenId?: string;
  nationality?: string;
  email?: string;
  phone?: string;
  organizationId?: number;
  isActive?: boolean;
}

export interface StaffRef {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
}

export interface Organization {
  id?: number;
  legalName: string;
  alternateName: string;
  taxNumber: string;
  idSao: string;
  representatives?: RepresentativeRef[];
  staff?: StaffRef[];
  createdTime?: string;
  updatedTime?: string;
}
