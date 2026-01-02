import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MissingOperationPlansService } from './missing-operation-plans.service';

describe('US 4.1.5 - Missing Operation Plans Service', () => {
  let service: MissingOperationPlansService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MissingOperationPlansService]
    });
    service = TestBed.inject(MissingOperationPlansService);
    httpMock = TestBed.inject(HttpTestingController);
    // Use the actual baseUrl from the service
    baseUrl = (service as any).baseUrl;
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getMissingPlans', () => {
    it('should retrieve all VVNs without operation plans', () => {
      const mockVVNs = [
        { id: 1, vesselName: 'Test Vessel 1', expectedArrival: '2026-12-10T08:00:00Z', status: 'Approved' },
        { id: 2, vesselName: 'Test Vessel 2', expectedArrival: '2026-12-10T12:00:00Z', status: 'Approved' }
      ];

      service.getMissingPlans().subscribe((vvns: any[]) => {
        expect(vvns.length).toBe(2);
        expect(vvns[0].vesselName).toBe('Test Vessel 1');
        expect(vvns[1].vesselName).toBe('Test Vessel 2');
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      expect(req.request.method).toBe('GET');
      req.flush(mockVVNs);
    });

    it('should return empty array when all VVNs have plans', () => {
      service.getMissingPlans().subscribe((vvns: any[]) => {
        expect(vvns.length).toBe(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('should filter by date when date parameter provided', () => {
      const date = '2026-12-10';
      const mockVVNs = [
        { id: 1, vesselName: 'Test Vessel', expectedArrival: '2026-12-10T08:00:00Z', status: 'Approved' }
      ];

      service.getMissingPlans(date).subscribe((vvns: any[]) => {
        expect(vvns.length).toBe(1);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/operation-plans/missing') &&
        request.method === 'GET' &&
        request.params.get('date') === date
      );
      req.flush(mockVVNs);
    });

    it('should handle network errors', () => {
      service.getMissingPlans().subscribe({
        next: () => fail('should have failed with network error'),
        error: (error: any) => {
          expect(error.status).toBe(0);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      req.error(new ProgressEvent('Network error'));
    });

    it('should handle 500 server error', () => {
      service.getMissingPlans().subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error: any) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('regeneratePlansForDay', () => {
    it('should regenerate plans for a specific day', () => {
      const request = {
        date: '2026-12-10',
        algorithm: 'FCFS',
        author: 'TestOperator',
        overwriteExisting: false
      };

      const mockResponse = {
        plansGenerated: 3,
        algorithm: 'FCFS',
        regenerationDate: '2026-12-10T10:00:00Z'
      };

      service.regeneratePlansForDay(request).subscribe((response: any) => {
        expect(response.plansGenerated).toBe(3);
        expect(response.algorithm).toBe('FCFS');
      });

      const req = httpMock.expectOne(`${baseUrl}/regenerate`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);
    });

    it('should support different algorithms', () => {
      const algorithms = ['FCFS', 'Priority', 'ShortestJob', 'RoundRobin'];

      algorithms.forEach((algorithm) => {
        const request = {
          date: '2026-12-10',
          algorithm: algorithm,
          author: 'TestOperator',
          overwriteExisting: false
        };

        service.regeneratePlansForDay(request).subscribe();

        const req = httpMock.expectOne(`${baseUrl}/regenerate`);
        expect(req.request.body.algorithm).toBe(algorithm);
        req.flush({ plansGenerated: 1, algorithm: algorithm });
      });
    });

    it('should handle overwriteExisting flag', () => {
      const request = {
        date: '2026-12-10',
        algorithm: 'FCFS',
        author: 'TestOperator',
        overwriteExisting: true
      };

      service.regeneratePlansForDay(request).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/regenerate`);
      expect(req.request.body.overwriteExisting).toBe(true);
      req.flush({ plansGenerated: 2 });
    });

    it('should handle 409 conflict when plans exist', () => {
      const request = {
        date: '2026-12-10',
        algorithm: 'FCFS',
        author: 'TestOperator',
        overwriteExisting: false
      };

      service.regeneratePlansForDay(request).subscribe({
        next: () => fail('should have failed with 409 conflict'),
        error: (error: any) => {
          expect(error.status).toBe(409);
          expect(error.error.existingPlansCount).toBeGreaterThan(0);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/regenerate`);
      req.flush(
        { existingPlansCount: 2, message: 'Plans already exist. Set overwriteExisting to true.' },
        { status: 409, statusText: 'Conflict' }
      );
    });

    it('should handle 400 bad request for invalid algorithm', () => {
      const request = {
        date: '2026-12-10',
        algorithm: 'InvalidAlgorithm',
        author: 'TestOperator',
        overwriteExisting: false
      };

      service.regeneratePlansForDay(request).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error: any) => {
          expect(error.status).toBe(400);
          expect(error.error.message).toContain('algorithm');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/regenerate`);
      req.flush(
        { message: 'Invalid algorithm selected' },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle 400 bad request for invalid date', () => {
      const request = {
        date: 'invalid-date',
        algorithm: 'FCFS',
        author: 'TestOperator',
        overwriteExisting: false
      };

      service.regeneratePlansForDay(request).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error: any) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/regenerate`);
      req.flush(
        { message: 'Invalid date format' },
        { status: 400, statusText: 'Bad Request' }
      );
    });
  });

  describe('checkExistingPlans', () => {
    it('should check existing plans count for a date', () => {
      const date = '2026-12-10';
      const mockResponse = {
        existingPlansCount: 2,
        totalVVNsCount: 5,
        missingPlansCount: 3,
        hasMinsingPlans: true
      };

      service.checkExistingPlans(date).subscribe((response: any) => {
        expect(response.existingPlansCount).toBe(2);
        expect(response.totalVVNsCount).toBe(5);
        expect(response.missingPlansCount).toBe(3);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/operation-plans/check-existing') &&
        request.method === 'GET' &&
        request.params.get('date') === date
      );
      req.flush(mockResponse);
    });

    it('should return zero counts when no VVNs exist', () => {
      const date = '2026-12-10';
      const mockResponse = {
        existingPlansCount: 0,
        totalVVNsCount: 0,
        missingPlansCount: 0,
        hasMissingPlans: false
      };

      service.checkExistingPlans(date).subscribe((response: any) => {
        expect(response.totalVVNsCount).toBe(0);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/operation-plans/check-existing') &&
        request.params.get('date') === date
      );
      req.flush(mockResponse);
    });
  });

  describe('getRegenerationHistory', () => {
    it('should retrieve regeneration history', () => {
      const mockHistory = [
        {
          date: '2026-12-10',
          algorithm: 'FCFS',
          author: 'Operator1',
          plansGenerated: 3,
          regeneratedAt: '2026-12-09T14:00:00Z'
        },
        {
          date: '2026-12-09',
          algorithm: 'Priority',
          author: 'Operator2',
          plansGenerated: 2,
          regeneratedAt: '2026-12-08T10:00:00Z'
        }
      ];

      service.getRegenerationHistory().subscribe((history: any[]) => {
        expect(history.length).toBe(2);
        expect(history[0].algorithm).toBe('FCFS');
        expect(history[1].algorithm).toBe('Priority');
      });

      const req = httpMock.expectOne(`${baseUrl}/regeneration-history`);
      expect(req.request.method).toBe('GET');
      req.flush(mockHistory);
    });

    it('should return empty array when no history exists', () => {
      service.getRegenerationHistory().subscribe((history: any[]) => {
        expect(history.length).toBe(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/regeneration-history`);
      req.flush([]);
    });

    it('should filter history by date range', () => {
      const startDate = '2026-12-01';
      const endDate = '2026-12-31';

      service.getRegenerationHistory(startDate, endDate).subscribe();

      const req = httpMock.expectOne((request) =>
        request.url.includes('/operation-plans/regeneration-history') &&
        request.method === 'GET' &&
        request.params.get('startDate') === startDate &&
        request.params.get('endDate') === endDate
      );
      req.flush([]);
    });
  });

  describe('getMissingPlansCount', () => {
    it('should retrieve count of missing plans', () => {
      const mockCount = { count: 5 };

      service.getMissingPlansCount().subscribe((result: any) => {
        expect(result.count).toBe(5);
      });

      const req = httpMock.expectOne(`${baseUrl}/missing/count`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCount);
    });

    it('should filter count by date', () => {
      const date = '2026-12-10';
      const mockCount = { count: 2 };

      service.getMissingPlansCount(date).subscribe((result: any) => {
        expect(result.count).toBe(2);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/operation-plans/missing/count') &&
        request.params.get('date') === date
      );
      req.flush(mockCount);
    });
  });

  describe('error handling', () => {
    it('should handle network timeout', () => {
      service.getMissingPlans().subscribe({
        next: () => fail('should have failed with timeout'),
        error: (error: any) => {
          expect(error).toBeDefined();
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      req.error(new ProgressEvent('Timeout'), { status: 0, statusText: 'Unknown Error' });
    });

    it('should handle unauthorized access (401)', () => {
      service.getMissingPlans().subscribe({
        next: () => fail('should have failed with 401'),
        error: (error: any) => {
          expect(error.status).toBe(401);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });

    it('should handle forbidden access (403)', () => {
      service.getMissingPlans().subscribe({
        next: () => fail('should have failed with 403'),
        error: (error: any) => {
          expect(error.status).toBe(403);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/missing`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });
    });
  });
});

