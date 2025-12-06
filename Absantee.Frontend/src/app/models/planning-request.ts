export interface PlanningRequest {
  /** Target date for the plan (ISO string) */
  targetDate: string;
  /** Algorithm: auto | optimal | greedy | multi-crane | genetic */
  algorithm: 'auto' | 'optimal' | 'greedy' | 'multi-crane' | 'genetic';
  /** Optional global time limit in seconds for the computation (used by auto selector). */
  timeLimitSeconds?: number;
  /** Optional parameters for the genetic algorithm */
  geneticParameters?: GeneticParameters;
}

export interface GeneticParameters {
  populationSize?: number;
  generations?: number;
  mutationRate?: number;
  crossoverRate?: number;
  timeBudgetSeconds?: number;
  mode?: 'single' | 'multi';
}
