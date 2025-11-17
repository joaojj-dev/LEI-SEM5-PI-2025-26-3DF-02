export interface Vessel {
  id?: number;
  imoNumber: string;
  name: string;
  type: string;
  operator: string;
}

export interface CreateVessel {
  imoNumber: string;
  name: string;
  type: string;
  operator: string;
}

export interface UpdateVessel {
  name: string;
  type: string;
  operator: string;
}

