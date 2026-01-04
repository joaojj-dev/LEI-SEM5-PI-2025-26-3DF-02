import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OemService } from './oem.service';
import { environment } from '../../environments/environment';

describe('OemService (US 4.1.1)', () => {
  let service: OemService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OemService]
    });

    service = TestBed.inject(OemService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('posts operation plans to the OEM API', () => {
    const payload = { planName: 'Plan A', targetDate: '2026-01-01' };
    const response = { id: 'plan-1', planName: 'Plan A', targetDate: '2026-01-01' };

    service.createOperationPlan(payload as any).subscribe((res) => {
      expect(res).toEqual(response as any);
    });

    const req = httpMock.expectOne((request) => request.url === `${baseUrl}/operation-plans`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(response);
  });

  it('queries operation plans with filters', () => {
    service.getOperationPlans({ from: '2026-01-01', to: '2026-01-31', vesselId: 'V-1' }).subscribe();

    const req = httpMock.expectOne((request) => request.url === `${baseUrl}/operation-plans`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('from')).toBe('2026-01-01');
    expect(req.request.params.get('to')).toBe('2026-01-31');
    expect(req.request.params.get('vesselId')).toBe('V-1');
    req.flush([]);
  });

  it('fetches an operation plan by id', () => {
    const response = { id: 'plan-2', planName: 'Plan B', targetDate: '2026-02-01' };

    service.getOperationPlanById('plan-2').subscribe((res) => {
      expect(res).toEqual(response as any);
    });

    const req = httpMock.expectOne(`${baseUrl}/operation-plans/plan-2`);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('updates an operation plan by id', () => {
    const payload = { planName: 'Plan C', modificationReason: 'Adjust dates' };
    const response = { message: 'Plan updated successfully' };

    service.updateOperationPlan('plan-3', payload as any).subscribe((res) => {
      expect(res).toEqual(response as any);
    });

    const req = httpMock.expectOne(`${baseUrl}/operation-plans/plan-3`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(response);
  });

  it('deletes an operation plan by id', () => {
    service.deleteOperationPlan('plan-4').subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${baseUrl}/operation-plans/plan-4`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('retrieves VVNs without plans with filters', () => {
    service.getVvnsWithoutPlans({ from: '2026-03-01', to: '2026-03-31' }).subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === `${baseUrl}/vessel-visit-notifications/missing-plans`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('from')).toBe('2026-03-01');
    expect(req.request.params.get('to')).toBe('2026-03-31');
    req.flush([]);
  });

  it('regenerates plans for a date', () => {
    const payload = { targetDate: '2026-04-01', algorithm: 'auto' };
    const response = { message: 'ok', deletedCount: 0, plan: null };

    service.regeneratePlansForDate(payload as any).subscribe((res) => {
      expect(res).toEqual(response as any);
    });

    const req = httpMock.expectOne(`${baseUrl}/operation-plans/regenerate-for-date`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(response);
  });

  it('queries resource utilization with required and optional params', () => {
    service.getResourceUtilization({
      fromDate: '2026-05-01',
      toDate: '2026-05-31',
      resourceType: 'crane',
      resourceId: 'CR-1'
    }).subscribe();

    const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resource-utilization`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('fromDate')).toBe('2026-05-01');
    expect(req.request.params.get('toDate')).toBe('2026-05-31');
    expect(req.request.params.get('resourceType')).toBe('crane');
    expect(req.request.params.get('resourceId')).toBe('CR-1');
    req.flush([]);
  });
});
