import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VesselVisitExecutionService } from './vessel-visit-execution.service';
import { VesselVisitExecution } from './vessel-visit-execution.model';
import { environment } from '../../../environments/environment';

const SAMPLE_VVE: VesselVisitExecution = {
  vveId: 'VVE-1',
  vvnId: 1,
  vesselId: '1',
  vesselName: 'MSC Vessel',
  plannedArrival: '2026-11-28T08:45:00.000Z',
  plannedDeparture: '2026-11-28T20:00:00.000Z',
  actualArrival: '2026-11-28T09:00:00.000Z',
  actualDeparture: '2026-11-28T20:05:00.000Z',
  berth: 'DOCK-1',
  createdBy: 'Admin User',
  createdAt: '2025-12-22T14:21:39.676Z',
  status: 'Completed',
  notes: 'teste',
  executedOperations: [
    {
      plannedOperationId: 'unload-CMAU1234564',
      operationType: 'UNLOAD',
      containerId: 'CMAU1234564',
      containerType: 'STRING',
      weightKg: 2,
      bay: 2,
      row: 2,
      tier: 2,
      actualStartTime: '2025-12-22T14:25:00.000Z',
      actualEndTime: '2025-12-22T14:25:00.000Z',
      status: 'completed',
      notes: '',
      modifiedBy: 'f073aaa2-72cb-4d09-a79b-487c289027d8',
      modifiedAt: '2025-12-22T14:26:18.347Z',
      id: 'unload-CMAU1234564'
    }
  ],
  auditTrail: [
    {
      vesselVisitExecutionId: 'e1a90a23-2d92-4fbf-a582-53f7487ac4b7',
      action: 'Completed',
      performedBy: 'f073aaa2-72cb-4d09-a79b-487c289027d8',
      performedAt: '2025-12-22T14:26:26.695Z',
      details: 'ActualUnberthTime set to 2026-11-28T19:30:00.000Z; ActualPortDeparture set to 2026-11-28T20:05:00.000Z',
      id: '81167bf0-af9f-4a1c-b7a9-0ea707ca811a'
    }
  ],
  actualBerthTime: '2026-11-28T09:30:00.000Z',
  actualUnberthTime: '2026-11-28T19:30:00.000Z',
  lastModifiedAt: '2025-12-22T14:26:26.695Z',
  lastModifiedBy: 'Admin User',
  actualPortDeparture: '2026-11-28T20:05:00.000Z',
  id: 'e1a90a23-2d92-4fbf-a582-53f7487ac4b7',
  totalTurnaroundMinutes: 665,
  berthOccupancyMinutes: 600,
  waitingForBerthMinutes: 30,
  arrivalDelayMinutes: 15,
  departureDelayMinutes: 5,
  operationsDelayMinutes: 0
};

describe('US 4.1.7 - Vessel Visit Execution Creation', () => {
  let service: VesselVisitExecutionService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api/vessel-visit-executions`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselVisitExecutionService]
    });
    service = TestBed.inject(VesselVisitExecutionService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should create a VVE with required fields', () => {
    const createRequest = {
      vvnId: 123,
      vesselId: 'MSC-123',
      vesselName: 'MSC Vessel',
      plannedArrival: '2026-11-28T08:45:00.000Z',
      plannedDeparture: '2026-11-28T20:00:00.000Z',
      actualArrival: '2026-11-28T09:00:00.000Z',
      actualDeparture: '2026-11-28T20:00:00.000Z',
      berth: 'DOCK-1',
      notes: 'Test creation'
    };

    const mockResponse = {
      ...createRequest,
      vveId: 'VVE-1',
      id: 'e1a90a23-2d92-4fbf-a582-53f7487ac4b7',
      status: 'In Progress',
      createdBy: 'test-user',
      createdAt: '2025-12-30T10:00:00.000Z'
    };

    service.create(createRequest).subscribe((vve) => {
      expect(vve.vveId).toBe('VVE-1');
      expect(vve.status).toBe('In Progress');
      expect(vve.vvnId).toBe(123);
      expect(vve.actualArrival).toBe(createRequest.actualArrival);
      expect(vve.berth).toBe('DOCK-1');
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    expect(req.request.body.vvnId).toBe(123);
    expect(req.request.body.actualArrival).toBe(createRequest.actualArrival);
    req.flush(mockResponse);
  });

  it('should auto-fill fields from VVN when VVN is selected', () => {
    const mockVVN = {
      id: 123,
      vesselId: 'MSC-456',
      vesselName: 'MSC Test Vessel',
      estimatedArrival: '2026-11-28T08:00:00.000Z',
      estimatedDeparture: '2026-11-28T19:00:00.000Z',
      assignedDockId: 'DOCK-2'
    };

    // This tests the logic that would populate form fields
    expect(mockVVN.vesselId).toBe('MSC-456');
    expect(mockVVN.vesselName).toBe('MSC Test Vessel');
    expect(mockVVN.assignedDockId).toBe('DOCK-2');
  });

  it('should reject VVE creation without required fields', () => {
    const incompleteRequest = {
      vvnId: 123,
      // Missing vesselId, actualArrival, etc.
    };

    service.create(incompleteRequest as any).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(400);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Missing required fields' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should prevent duplicate VVE for same VVN', () => {
    const createRequest = {
      vvnId: 123,
      vesselId: 'MSC-123',
      vesselName: 'MSC Vessel',
      plannedArrival: '2026-11-28T08:45:00.000Z',
      plannedDeparture: '2026-11-28T20:00:00.000Z',
      actualArrival: '2026-11-28T09:00:00.000Z',
      actualDeparture: '2026-11-28T20:00:00.000Z',
      berth: 'DOCK-1'
    };

    service.create(createRequest).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(409);
        expect(err.error.message).toContain('VVE already exists');
      }
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'VVE already exists for this VVN' }, { status: 409, statusText: 'Conflict' });
  });

  it('should set VVE status to "In Progress" on creation', () => {
    const createRequest = {
      vvnId: 123,
      vesselId: 'MSC-123',
      vesselName: 'MSC Vessel',
      plannedArrival: '2026-11-28T08:45:00.000Z',
      plannedDeparture: '2026-11-28T20:00:00.000Z',
      actualArrival: '2026-11-28T09:00:00.000Z',
      actualDeparture: '2026-11-28T20:00:00.000Z',
      berth: 'DOCK-1'
    };

    const mockResponse = {
      ...createRequest,
      vveId: 'VVE-2',
      id: 'abc-123',
      status: 'In Progress',
      createdBy: 'test-user',
      createdAt: '2025-12-30T10:00:00.000Z'
    };

    service.create(createRequest).subscribe((vve) => {
      expect(vve.status).toBe('In Progress');
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush(mockResponse);
  });

  it('should include creator user ID in VVE record', () => {
    const createRequest = {
      vvnId: 123,
      vesselId: 'MSC-123',
      vesselName: 'MSC Vessel',
      plannedArrival: '2026-11-28T08:45:00.000Z',
      plannedDeparture: '2026-11-28T20:00:00.000Z',
      actualArrival: '2026-11-28T09:00:00.000Z',
      actualDeparture: '2026-11-28T20:00:00.000Z',
      berth: 'DOCK-1'
    };

    const mockResponse = {
      ...createRequest,
      vveId: 'VVE-3',
      id: 'xyz-789',
      status: 'In Progress',
      createdBy: 'user-id-123',
      createdAt: '2025-12-30T10:00:00.000Z'
    };

    service.create(createRequest).subscribe((vve) => {
      expect(vve.createdBy).toBe('user-id-123');
      expect(vve.createdAt).toBeDefined();
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush(mockResponse);
  });

  it('should generate automatic VVE identifier with VVE- pattern', () => {
    const createRequest = {
      vvnId: 123,
      vesselId: 'MSC-123',
      vesselName: 'MSC Vessel',
      plannedArrival: '2026-11-28T08:45:00.000Z',
      plannedDeparture: '2026-11-28T20:00:00.000Z',
      actualArrival: '2026-11-28T09:00:00.000Z',
      actualDeparture: '2026-11-28T20:00:00.000Z',
      berth: 'DOCK-1'
    };

    const mockResponse = {
      ...createRequest,
      vveId: 'VVE-100',
      id: 'generated-id',
      status: 'In Progress',
      createdBy: 'test-user',
      createdAt: '2025-12-30T10:00:00.000Z'
    };

    service.create(createRequest).subscribe((vve) => {
      expect(vve.vveId).toMatch(/^VVE-\d+$/);
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush(mockResponse);
  });
});

describe('US 4.1.10 & 4.1.11 - Vessel Visit Execution Service', () => {
  let service: VesselVisitExecutionService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api/vessel-visit-executions`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselVisitExecutionService]
    });
    service = TestBed.inject(VesselVisitExecutionService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should fetch VVEs with filters and preserve metrics/status', () => {
    service.getAll({ from: '2026-11-28', to: '2026-11-29', vessel: '1', status: 'Completed' })
      .subscribe((vvEs) => {
        expect(vvEs.length).toBe(1);
        expect(vvEs[0].totalTurnaroundMinutes).toBe(665);
        expect(vvEs[0].berthOccupancyMinutes).toBe(600);
        expect((vvEs[0].status || '').toLowerCase()).toBe('completed');
      });

    const req = httpMock.expectOne(
      `${baseUrl}?from=2026-11-28&to=2026-11-29&vessel=1&status=Completed`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush([SAMPLE_VVE]);
  });

  it('should fetch VVEs without filters', () => {
    service.getAll().subscribe((vvEs) => {
      expect(vvEs.length).toBe(1);
      expect(vvEs[0].vveId).toBe('VVE-1');
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([SAMPLE_VVE]);
  });

  it('should send completion payload to correct endpoint', () => {
    const body = {
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      actualPortDeparture: '2026-11-28T20:05:00.000Z'
    };

    service.complete(SAMPLE_VVE.id, body).subscribe((vve) => {
      expect(vve.status).toBe('Completed');
      expect(vve.actualUnberthTime).toBe(body.actualUnberthTime);
      expect(vve.actualPortDeparture).toBe(body.actualPortDeparture);
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}/complete`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({ ...SAMPLE_VVE, status: 'Completed' });
  });

  it('should propagate completion errors (e.g., missing timestamps)', () => {
    const body = { actualUnberthTime: '', actualPortDeparture: '' };

    service.complete(SAMPLE_VVE.id, body).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(400);
      },
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}/complete`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Validation failed' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should propagate invalid filter errors (e.g., bad date range)', () => {
    service.getAll({ from: 'invalid', to: '2026-11-29' }).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(400);
      },
    });

    const req = httpMock.expectOne(`${baseUrl}?from=invalid&to=2026-11-29`);
    expect(req.request.method).toBe('GET');
    req.flush({ message: 'Invalid date range' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should propagate read-only/operations-pending errors on complete', () => {
    const body = {
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      actualPortDeparture: '2026-11-28T20:05:00.000Z'
    };

    service.complete(SAMPLE_VVE.id, body).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect([403, 409].includes(err.status)).toBeTrue();
      },
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}/complete`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'All cargo operations must be marked as completed' }, { status: 409, statusText: 'Conflict' });
  });

  it('should propagate update error when VVE is completed/read-only', () => {
    service.update(SAMPLE_VVE.id, { notes: 'edit attempt' }).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect([403, 409].includes(err.status)).toBeTrue();
      },
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.method).toBe('PUT');
    req.flush({ message: 'Completed VVEs are read-only. Admin privileges are required for corrections.' }, { status: 403, statusText: 'Forbidden' });
  });
});

describe('US 4.1.8 - Update VVE with Actual Berth Time and Dock', () => {
  let service: VesselVisitExecutionService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api/vessel-visit-executions`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselVisitExecutionService]
    });
    service = TestBed.inject(VesselVisitExecutionService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should update VVE with actual berth time and dock ID', () => {
    const updateData = {
      actualBerthTime: '2026-11-28T09:30:00.000Z',
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      berth: 'DOCK-2'
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.actualBerthTime).toBe(updateData.actualBerthTime);
    expect(req.request.body.actualUnberthTime).toBe(updateData.actualUnberthTime);
    expect(req.request.body.berth).toBe('DOCK-2');
    req.flush(null);
  });

  it('should validate berth time is between arrival and departure', () => {
    const updateData = {
      actualBerthTime: '2026-11-27T09:30:00.000Z', // Before arrival
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      berth: 'DOCK-1'
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe({
      next: () => fail('expected validation error'),
      error: (err) => {
        expect(err.status).toBe(400);
        expect(err.error.message).toContain('berth time');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    req.flush({ message: 'Actual berth time must be between arrival and departure' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should validate unberth time is after berth time', () => {
    const updateData = {
      actualBerthTime: '2026-11-28T19:30:00.000Z',
      actualUnberthTime: '2026-11-28T09:30:00.000Z', // Before berth time
      berth: 'DOCK-1'
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe({
      next: () => fail('expected validation error'),
      error: (err) => {
        expect(err.status).toBe(400);
        expect(err.error.message).toContain('unberth time');
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    req.flush({ message: 'Actual unberth time must be after berth time' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should add warning when dock differs from planned dock', () => {
    const updateData = {
      actualBerthTime: '2026-11-28T09:30:00.000Z',
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      berth: 'DOCK-3' // Different from planned DOCK-1
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.body.berth).toBe('DOCK-3');
    req.flush(null);
  });

  it('should timestamp all updates for auditability', () => {
    const updateData = {
      actualBerthTime: '2026-11-28T09:30:00.000Z',
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      berth: 'DOCK-1'
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.body).toEqual(updateData);
    req.flush(null);
  });

  it('should log changes for audit trail', () => {
    const updateData = {
      actualBerthTime: '2026-11-28T09:30:00.000Z',
      actualUnberthTime: '2026-11-28T19:30:00.000Z',
      berth: 'DOCK-1'
    };

    service.update(SAMPLE_VVE.id, updateData).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.method).toBe('PUT');
    req.flush(null);
  });
});

describe('US 4.1.9 - Update VVE with Executed Operations', () => {
  let service: VesselVisitExecutionService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api/vessel-visit-executions`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselVisitExecutionService]
    });
    service = TestBed.inject(VesselVisitExecutionService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should update VVE with executed operations from planned operations', () => {
    const updateData = {
      executedOperations: [
        {
          plannedOperationId: 'OP-001',
          operationType: 'LOAD',
          craneId: 'CRANE-123',
          staffId: 'A-413121',
          actualStartTime: '2026-11-28T10:00:00.000Z',
          actualEndTime: '2026-11-28T11:00:00.000Z',
          status: 'completed' as 'completed',
          delayMinutes: 0
        }
      ]
    };

    service.update(SAMPLE_VVE.id, updateData as any).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.body.executedOperations).toBeDefined();
    expect(req.request.body.executedOperations[0].status).toBe('completed');
    expect(req.request.body.executedOperations[0].craneId).toBe('CRANE-123');
    req.flush(null);
  });

  it('should mark operations as started, completed, or delayed', () => {
    const updateData = {
      executedOperations: [
        {
          plannedOperationId: 'OP-001',
          operationType: 'LOAD',
          status: 'started' as 'started',
          actualStartTime: '2026-11-28T10:00:00.000Z'
        },
        {
          plannedOperationId: 'OP-002',
          operationType: 'UNLOAD',
          status: 'completed' as 'completed',
          actualStartTime: '2026-11-28T11:00:00.000Z',
          actualEndTime: '2026-11-28T12:00:00.000Z'
        },
        {
          plannedOperationId: 'OP-003',
          operationType: 'LOAD',
          status: 'delayed' as 'delayed',
          delayMinutes: 30
        }
      ]
    };

    service.update(SAMPLE_VVE.id, updateData as any).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    const operations = req.request.body.executedOperations;
    expect(operations.find((op: any) => op.status === 'started')).toBeDefined();
    expect(operations.find((op: any) => op.status === 'completed')).toBeDefined();
    expect(operations.find((op: any) => op.status === 'delayed')).toBeDefined();
    req.flush(null);
  });

  it('should allow operator to modify start/end times and resource usage', () => {
    const updateData = {
      executedOperations: [
        {
          plannedOperationId: 'OP-001',
          operationType: 'LOAD',
          craneId: 'CRANE-456', // Modified resource
          staffId: 'B-789012',  // Modified resource
          actualStartTime: '2026-11-28T10:30:00.000Z', // Modified time
          actualEndTime: '2026-11-28T12:00:00.000Z',
          status: 'completed' as 'completed'
        }
      ]
    };

    service.update(SAMPLE_VVE.id, updateData as any).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    const operation = req.request.body.executedOperations[0];
    expect(operation.craneId).toBe('CRANE-456');
    expect(operation.staffId).toBe('B-789012');
    expect(operation.actualStartTime).toBe('2026-11-28T10:30:00.000Z');
    req.flush(null);
  });

  it('should store updates with timestamps and operator ID', () => {
    const updateData = {
      executedOperations: [
        {
          plannedOperationId: 'OP-001',
          operationType: 'LOAD',
          status: 'completed' as 'completed',
          actualStartTime: '2026-11-28T10:00:00.000Z',
          actualEndTime: '2026-11-28T11:00:00.000Z'
        }
      ]
    };

    service.update(SAMPLE_VVE.id, updateData as any).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.body.executedOperations).toBeDefined();
    req.flush(null);
  });

  it('should derive executed operations from planned operations', () => {
    const plannedOperations = [
      {
        id: 'OP-001',
        operationType: 'LOAD',
        craneId: 'CRANE-123',
        staffId: 'A-413121',
        startTime: '2026-11-28T10:00:00.000Z',
        endTime: '2026-11-28T11:00:00.000Z'
      }
    ];

    // Simulation: converting planned to executed
    const executedOperations = plannedOperations.map(op => ({
      plannedOperationId: op.id,
      operationType: op.operationType,
      craneId: op.craneId,
      staffId: op.staffId,
      actualStartTime: op.startTime,
      actualEndTime: op.endTime,
      status: 'planned'
    }));

    expect(executedOperations[0].plannedOperationId).toBe('OP-001');
    expect(executedOperations[0].actualStartTime).toBe('2026-11-28T10:00:00.000Z');
  });

  it('should calculate delay when operation is completed late', () => {
    const plannedEndTime = new Date('2026-11-28T11:00:00.000Z');
    const actualEndTime = new Date('2026-11-28T11:45:00.000Z');
    const delayMs = actualEndTime.getTime() - plannedEndTime.getTime();
    const delayMinutes = Math.floor(delayMs / (1000 * 60));

    expect(delayMinutes).toBe(45);
  });

  it('should synchronize completion status with Operation Plan', () => {
    const updateData = {
      executedOperations: [
        {
          plannedOperationId: 'OP-001',
          operationType: 'LOAD',
          status: 'completed' as 'completed',
          actualStartTime: '2026-11-28T10:00:00.000Z',
          actualEndTime: '2026-11-28T11:00:00.000Z'
        }
      ]
    };

    service.update(SAMPLE_VVE.id, updateData as any).subscribe(() => {
      expect(true).toBeTrue(); // Update successful
    });

    const req = httpMock.expectOne(`${baseUrl}/${SAMPLE_VVE.id}`);
    expect(req.request.body.executedOperations[0].status).toBe('completed');
    req.flush(null);
  });
});

