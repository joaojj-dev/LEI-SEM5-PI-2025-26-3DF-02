import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { OperationsExecutionComponent } from './operations-execution.component';
import { PlanningService } from '../services/planning.service';
import { OemService } from '../services/oem.service';
import { AuthService } from '../auth/auth.service';
import { PlanningResponse } from '../models/planning-response';

describe('OperationsExecutionComponent (US 4.1.2)', () => {
  let component: OperationsExecutionComponent;
  let planningService: jasmine.SpyObj<PlanningService>;
  let oemService: jasmine.SpyObj<OemService>;
  let authService: jasmine.SpyObj<AuthService>;

  const buildResponse = (overrides: Partial<PlanningResponse> = {}): PlanningResponse => ({
    status: 'ok',
    message: 'Generated schedule',
    isFeasible: true,
    totalDelayMinutes: 0,
    computationTimeSeconds: 2,
    warnings: [],
    schedule: [
      {
        taskId: 'TASK-1',
        notificationId: 101,
        vesselId: 12,
        vesselName: 'Atlas',
        dockId: 3,
        craneId: 'CR-7',
        staffId: 'ST-1',
        storageAreaId: 9,
        startTime: '2026-11-28T08:00:00.000Z',
        endTime: '2026-11-28T10:00:00.000Z',
        operationType: 'LOAD',
        delayMinutes: 0,
        numCranesUsed: 1,
        isMultiCrane: false
      }
    ],
    ...overrides
  });

  beforeEach(() => {
    planningService = jasmine.createSpyObj<PlanningService>('PlanningService', ['computeSchedule']);
    oemService = jasmine.createSpyObj<OemService>('OemService', ['createOperationPlan']);
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['getUserName']);

    TestBed.configureTestingModule({
      imports: [OperationsExecutionComponent, RouterTestingModule],
      providers: [
        { provide: PlanningService, useValue: planningService },
        { provide: OemService, useValue: oemService },
        { provide: AuthService, useValue: authService }
      ]
    });

    component = TestBed.createComponent(OperationsExecutionComponent).componentInstance;
  });

  it('requests schedule generation for the selected day and algorithm', () => {
    planningService.computeSchedule.and.returnValue(of(buildResponse()));
    authService.getUserName.and.returnValue('Planner');

    component.form.patchValue({
      targetDate: '2026-11-28',
      algorithm: 'greedy',
      timeLimitSeconds: 5
    });

    component.generatePlans();

    expect(planningService.computeSchedule).toHaveBeenCalledTimes(1);
    const req = planningService.computeSchedule.calls.mostRecent().args[0] as any;
    expect(req.algorithm).toBe('greedy');
    expect(req.targetDate).toContain('2026-11-28');
    expect(req.timeLimitSeconds).toBe(5);
    expect(component.previewPlan?.createdBy).toBe('Planner');
  });

  it('builds an auditable preview plan with metadata and operations', () => {
    authService.getUserName.and.returnValue('Logistics Operator');
    const response = buildResponse({
      selectionMetrics: {
        vessels: 5,
        operations: 4,
        cranes: 2,
        staff: 3,
        storageAreas: 1,
        score: 1,
        timeLimitSeconds: 10
      }
    });
    planningService.computeSchedule.and.returnValue(of(response));

    component.form.patchValue({
      targetDate: '2026-11-28',
      algorithm: 'auto',
      timeLimitSeconds: 10
    });

    component.generatePlans();

    expect(component.previewPlan).toBeTruthy();
    expect(component.previewPlan?.planName).toContain('2026-11-28');
    expect(component.previewPlan?.createdBy).toBe('Logistics Operator');
    expect(component.previewPlan?.algorithmUsed).toBe('EDD-Based Optimal');
    expect(component.previewPlan?.notes).toContain('Auto escolheu');
    expect(component.previewPlan?.operations.length).toBe(1);
    expect(component.previewPlan?.operations[0]).toEqual(
      jasmine.objectContaining({
        notificationId: '101',
        vesselName: 'Atlas',
        dockId: '3',
        craneId: 'CR-7',
        startTime: '2026-11-28T08:00:00.000Z',
        endTime: '2026-11-28T10:00:00.000Z',
        operationType: 'LOAD'
      })
    );
  });

  it('saves the preview plan to the OEM module', () => {
    planningService.computeSchedule.and.returnValue(of(buildResponse()));
    oemService.createOperationPlan.and.returnValue(of({} as any));
    authService.getUserName.and.returnValue('Planner');

    component.form.patchValue({
      targetDate: '2026-11-28',
      algorithm: 'greedy'
    });

    component.generatePlans();
    component.savePlan();

    expect(oemService.createOperationPlan).toHaveBeenCalledTimes(1);
    expect(component.saveSuccess).toBeTrue();
  });

  it('reports errors when planning generation fails', () => {
    planningService.computeSchedule.and.returnValue(
      throwError(() => ({ error: { message: 'Planner unavailable' } }))
    );

    component.form.patchValue({
      targetDate: '2026-11-28',
      algorithm: 'greedy'
    });

    component.generatePlans();

    expect(component.error).toBe('Planner unavailable');
    expect(component.loading).toBeFalse();
  });

  it('does not call planning when the form is invalid', () => {
    component.form.patchValue({ targetDate: '' });

    component.generatePlans();

    expect(planningService.computeSchedule).not.toHaveBeenCalled();
  });
});
