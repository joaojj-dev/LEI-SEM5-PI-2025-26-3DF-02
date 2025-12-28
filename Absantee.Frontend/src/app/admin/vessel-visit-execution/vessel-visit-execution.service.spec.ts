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
