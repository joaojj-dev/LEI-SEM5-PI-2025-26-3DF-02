import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ResourceAllocationService } from './resource-allocation.service';

describe('US 4.1.6 - Resource Allocation Service', () => {
  let service: ResourceAllocationService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ResourceAllocationService]
    });
    service = TestBed.inject(ResourceAllocationService);
    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = (service as any).baseUrl;
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getResourceAllocation', () => {
    it('should get allocation for a crane', () => {
      const query = {
        resourceType: 'crane' as const,
        resourceId: 'CRANE-01',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      const mockResponse = {
        resourceType: 'crane',
        resourceId: 'CRANE-01',
        totalAllocatedTime: 156.5,
        operationCount: 23,
        utilizationRate: 78.25,
        period: {
          startDate: '2026-12-01T00:00:00Z',
          endDate: '2026-12-31T23:59:59Z'
        },
        unit: 'hours',
        onlySavedPlans: true
      };

      service.getResourceAllocation(query).subscribe((result: any) => {
        expect(result.resourceType).toBe('crane');
        expect(result.resourceId).toBe('CRANE-01');
        expect(result.totalAllocatedTime).toBe(156.5);
        expect(result.operationCount).toBe(23);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation') &&
        request.method === 'GET' &&
        request.params.get('type') === 'crane' &&
        request.params.get('id') === 'CRANE-01'
      );
      req.flush(mockResponse);
    });

    it('should get allocation for a dock', () => {
      const query = {
        resourceType: 'dock' as const,
        resourceId: 'DOCK-1',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      const mockResponse = {
        resourceType: 'dock',
        resourceId: 'DOCK-1',
        totalAllocatedTime: 245.8,
        operationCount: 18,
        period: { startDate: '2026-12-01T00:00:00Z', endDate: '2026-12-31T23:59:59Z' },
        unit: 'hours',
        onlySavedPlans: true
      };

      service.getResourceAllocation(query).subscribe((result: any) => {
        expect(result.resourceType).toBe('dock');
        expect(result.resourceId).toBe('DOCK-1');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation') &&
        request.params.get('type') === 'dock'
      );
      req.flush(mockResponse);
    });

    it('should get allocation for staff', () => {
      const query = {
        resourceType: 'staff' as const,
        resourceId: 'STAFF-001',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      const mockResponse = {
        resourceType: 'staff',
        resourceId: 'STAFF-001',
        totalAllocatedTime: 112.3,
        operationCount: 31,
        period: { startDate: '2026-12-01T00:00:00Z', endDate: '2026-12-31T23:59:59Z' },
        unit: 'hours',
        onlySavedPlans: true
      };

      service.getResourceAllocation(query).subscribe((result: any) => {
        expect(result.resourceType).toBe('staff');
        expect(result.resourceId).toBe('STAFF-001');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation') &&
        request.params.get('type') === 'staff'
      );
      req.flush(mockResponse);
    });

    it('should include breakdown when requested', () => {
      const query = {
        resourceType: 'crane' as const,
        resourceId: 'CRANE-01',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        includeBreakdown: true
      };

      const mockResponse = {
        resourceType: 'crane',
        resourceId: 'CRANE-01',
        totalAllocatedTime: 156.5,
        operationCount: 23,
        period: { startDate: '2026-12-01T00:00:00Z', endDate: '2026-12-31T23:59:59Z' },
        unit: 'hours',
        onlySavedPlans: true,
        breakdown: [
          { vvnId: 1, vesselName: 'MSC Mediterranean', allocatedTime: 45.5, startTime: '2026-12-05T10:00:00Z', endTime: '2026-12-05T18:00:00Z' },
          { vvnId: 2, vesselName: 'Maersk Explorer', allocatedTime: 62.3, startTime: '2026-12-10T08:00:00Z', endTime: '2026-12-10T20:00:00Z' }
        ]
      };

      service.getResourceAllocation(query).subscribe((result: any) => {
        expect(result.breakdown).toBeDefined();
        expect(result.breakdown.length).toBe(2);
        expect(result.breakdown[0].vesselName).toBe('MSC Mediterranean');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation') &&
        request.params.get('includeBreakdown') === 'true'
      );
      req.flush(mockResponse);
    });

    it('should handle 400 error for invalid resource type', () => {
      const query = {
        resourceType: 'invalid' as any,
        resourceId: 'TEST-001',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      service.getResourceAllocation(query).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error: any) => {
          expect(error.status).toBe(400);
        }
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation')
      );
      req.flush({ message: 'Invalid resource type' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle 404 error for non-existent resource', () => {
      const query = {
        resourceType: 'crane' as const,
        resourceId: 'NON-EXISTENT',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      service.getResourceAllocation(query).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error: any) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation')
      );
      req.flush({ message: 'Resource not found' }, { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getAllResourcesSummary', () => {
    it('should get summary for all cranes', () => {
      const mockSummary = [
        {
          resourceId: 'CRANE-01',
          totalAllocatedTime: 156.5,
          operationCount: 23,
          utilizationRate: 78.25,
          workloadStatus: 'Normal' as const
        },
        {
          resourceId: 'CRANE-02',
          totalAllocatedTime: 198.2,
          operationCount: 31,
          utilizationRate: 92.10,
          workloadStatus: 'Overloaded' as const
        }
      ];

      service.getAllResourcesSummary('crane', '2026-12-01', '2026-12-31').subscribe((summary: any[]) => {
        expect(summary.length).toBe(2);
        expect(summary[0].resourceId).toBe('CRANE-01');
        expect(summary[1].workloadStatus).toBe('Overloaded');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary') &&
        request.params.get('type') === 'crane'
      );
      req.flush(mockSummary);
    });

    it('should get summary for all docks', () => {
      const mockSummary = [
        { resourceId: 'DOCK-1', totalAllocatedTime: 245.8, operationCount: 18, utilizationRate: 85.5, workloadStatus: 'Normal' as const }
      ];

      service.getAllResourcesSummary('dock', '2026-12-01', '2026-12-31').subscribe((summary: any[]) => {
        expect(summary[0].resourceId).toBe('DOCK-1');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary') &&
        request.params.get('type') === 'dock'
      );
      req.flush(mockSummary);
    });

    it('should get summary for all staff', () => {
      const mockSummary = [
        { resourceId: 'STAFF-001', totalAllocatedTime: 112.3, operationCount: 31, utilizationRate: 65.2, workloadStatus: 'Normal' as const },
        { resourceId: 'STAFF-002', totalAllocatedTime: 45.8, operationCount: 12, utilizationRate: 26.5, workloadStatus: 'Underutilized' as const }
      ];

      service.getAllResourcesSummary('staff', '2026-12-01', '2026-12-31').subscribe((summary: any[]) => {
        expect(summary.length).toBe(2);
        expect(summary[1].workloadStatus).toBe('Underutilized');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary') &&
        request.params.get('type') === 'staff'
      );
      req.flush(mockSummary);
    });

    it('should include comparison with previous period when requested', () => {
      const mockSummary = [
        {
          resourceId: 'CRANE-01',
          totalAllocatedTime: 156.5,
          operationCount: 23,
          utilizationRate: 78.25,
          workloadStatus: 'Normal' as const,
          previousPeriodTime: 140.2,
          changePercentage: 11.6
        }
      ];

      service.getAllResourcesSummary('crane', '2026-12-01', '2026-12-31', true).subscribe((summary: any[]) => {
        expect(summary[0].previousPeriodTime).toBe(140.2);
        expect(summary[0].changePercentage).toBe(11.6);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary') &&
        request.params.get('compareToPrevious') === 'true'
      );
      req.flush(mockSummary);
    });

    it('should return empty array when no resources exist', () => {
      service.getAllResourcesSummary('crane', '2026-12-01', '2026-12-31').subscribe((summary: any[]) => {
        expect(summary.length).toBe(0);
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary')
      );
      req.flush([]);
    });
  });

  describe('exportResourceAllocation', () => {
    it('should export to CSV', () => {
      const mockBlob = new Blob(['resource,time\nCRANE-01,156.5'], { type: 'text/csv' });

      service.exportResourceAllocation('crane', '2026-12-01', '2026-12-31', 'csv').subscribe((blob: Blob) => {
        expect(blob.type).toBe('text/csv');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/export') &&
        request.params.get('format') === 'csv'
      );
      req.flush(mockBlob);
    });

    it('should export to PDF', () => {
      const mockBlob = new Blob(['PDF content'], { type: 'application/pdf' });

      service.exportResourceAllocation('crane', '2026-12-01', '2026-12-31', 'pdf').subscribe((blob: Blob) => {
        expect(blob.type).toBe('application/pdf');
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/export') &&
        request.params.get('format') === 'pdf'
      );
      req.flush(mockBlob);
    });
  });

  describe('error handling', () => {
    it('should handle network errors', () => {
      const query = {
        resourceType: 'crane' as const,
        resourceId: 'CRANE-01',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      service.getResourceAllocation(query).subscribe({
        next: () => fail('should have failed with network error'),
        error: (error: any) => {
          expect(error).toBeDefined();
        }
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation')
      );
      req.error(new ProgressEvent('Network error'));
    });

    it('should handle 500 server error', () => {
      const query = {
        resourceType: 'crane' as const,
        resourceId: 'CRANE-01',
        startDate: '2026-12-01',
        endDate: '2026-12-31'
      };

      service.getResourceAllocation(query).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error: any) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation')
      );
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle unauthorized access (401)', () => {
      service.getAllResourcesSummary('crane', '2026-12-01', '2026-12-31').subscribe({
        next: () => fail('should have failed with 401'),
        error: (error: any) => {
          expect(error.status).toBe(401);
        }
      });

      const req = httpMock.expectOne((request) =>
        request.url.includes('/resources/allocation/summary')
      );
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });
  });
});

