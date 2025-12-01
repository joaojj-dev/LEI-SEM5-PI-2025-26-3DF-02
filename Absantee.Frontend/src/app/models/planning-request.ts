export interface PlanningRequest {
  /** Target date for the plan (ISO string) */
  targetDate: string;
  /** Algorithm: optimal | greedy | multi-crane | genetic */
  algorithm: 'optimal' | 'greedy' | 'multi-crane' | 'genetic';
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
