export interface ComplementaryTaskCategory {
  id: string;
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

