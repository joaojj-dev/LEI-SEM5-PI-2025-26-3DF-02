export interface PlanningResponse {
  planId?: string;
  generatedAt?: string;
  status: string;
  message?: string;
  isFeasible: boolean;
  totalDelayMinutes: number;
  computationTimeSeconds?: number;
  algorithm?: string;
  strategyUsed?: 'single_crane' | 'multi_crane';
  multiCraneNeeded?: boolean;
  selectionReason?: string;
  selectionMetrics?: SelectionMetrics;
  selectionPolicy?: SelectionPolicy;
  warnings: string[];
  schedule: ScheduledTask[];
  metrics?: PlanningMetrics;
  originalSchedule?: ScheduledTask[];
}

export interface ScheduledTask {
  taskId: number | string;
  notificationId?: number;
  vesselId: number;
  vesselName?: string;
  dockId: number;
  craneId: string;
  staffId: string;
  storageAreaId: number;
  startTime: string;
  endTime: string;
  operationType: string;
  delayMinutes: number;
  numCranesUsed?: number;
  isMultiCrane?: boolean;
}

export interface PlanningMetrics {
  singleCrane?: StrategyMetrics;
  multiCrane?: StrategyMetrics;
  comparison?: ComparisonMetrics;
}

export interface StrategyMetrics {
  totalDelayMinutes: number;
  craneHours: number;
  multiCraneOperations: number;
  computationTimeSeconds: number;
}

export interface ComparisonMetrics {
  delayReductionMinutes: number;
  delayReductionPercent: number;
  craneHoursIncrease: number;
  strategyChosen?: string;
}

export interface SelectionMetrics {
  vessels: number;
  operations: number;
  cranes: number;
  staff: number;
  storageAreas: number;
  score: number;
  scale?: string;
  timeLimitSeconds: number;
  timeClass?: string;
}

export interface SelectionPolicy {
  weights: SelectionWeights;
  smallMaxScore: number;
  mediumMaxScore: number;
  tightTimeLimitSeconds: number;
  relaxedTimeLimitSeconds: number;
}

export interface SelectionWeights {
  vessels: number;
  operations: number;
  cranes: number;
}
