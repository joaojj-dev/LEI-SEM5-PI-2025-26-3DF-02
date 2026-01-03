export interface ComplementaryTask {
  id: string;
  categoryId: string;
  vesselVisitId: number;
  responsibleTeam: string;
  startTime: string;
  endTime?: string;
  status: 'Planned' | 'Ongoing' | 'Completed' | 'Cancelled';
  isSuspending: boolean;
}

export interface CreateComplementaryTask {
  categoryId: string;
  vesselVisitId: number;
  responsibleTeam: string;
  startTime: string;
  isSuspending: boolean;
}

export interface UpdateComplementaryTask {
  categoryId?: string;
  vesselVisitId?: number;
  responsibleTeam?: string;
  startTime?: string;
  endTime?: string;
  status?: 'Planned' | 'Ongoing' | 'Completed' | 'Cancelled';
  isSuspending?: boolean;
}

