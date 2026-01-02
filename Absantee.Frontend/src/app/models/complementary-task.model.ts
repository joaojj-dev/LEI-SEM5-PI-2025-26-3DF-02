export interface ComplementaryTask {
  id: string;
  categoryId: number;
  vesselVisitId: number;
  responsibleTeam: string;
  startTime: string;
  endTime?: string;
  status: string;
  isSuspending: boolean;
}

export interface CreateComplementaryTask {
  categoryId: number;
  vesselVisitId: number;
  responsibleTeam: string;
  startTime: string;
  isSuspending: boolean;
}

export interface UpdateComplementaryTask {
  responsibleTeam: string;
  startTime: string;
  isSuspending: boolean;
}

