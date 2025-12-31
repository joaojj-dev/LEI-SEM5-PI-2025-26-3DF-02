export interface ComplementaryTaskCategory {
  id: number;
  code: string;
  name: string;
  description: string;
  defaultDuration?: number;
}

export interface CreateComplementaryTaskCategory {
  code: string;
  name: string;
  description: string;
  defaultDuration?: number;
}

