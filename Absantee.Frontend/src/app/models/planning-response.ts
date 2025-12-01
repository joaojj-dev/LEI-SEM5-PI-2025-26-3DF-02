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
  warnings: string[];
  schedule: ScheduledTask[];
  metrics?: PlanningMetrics;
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
