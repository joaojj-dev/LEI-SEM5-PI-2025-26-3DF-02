import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OperationPlanService } from './operation-plan.service';
import {
  OperationPlan,
  UpdateOperationPlanRequest,
  ValidationResult
} from '../models/operation-plan.model';
import { environment } from '../../environments/environment';

const SAMPLE_OPERATION_PLAN: OperationPlan = {
  id: 'op-1',
  vvnId: 123,
  vesselName: 'MSC Test Vessel',
  craneAssignment: 'CRANE-01',
  startTime: '2026-12-05T10:00:00.000Z',
  endTime: '2026-12-05T18:00:00.000Z',
  staffAssignments: ['STAFF-001', 'STAFF-002'],
  status: 'Active',
  version: 1,
  operations: [
    {
      operationId: 'op-1-1',
      operationType: 'UNLOAD',
      containerId: 'CONT-001',
      scheduledStartTime: '2026-12-05T10:30:00.000Z',
      scheduledEndTime: '2026-12-05T12:00:00.000Z',
      status: 'Scheduled'
    }
  ],
  changeLogs: [
    {
      timestamp: '2026-12-01T10:00:00.000Z',
      author: 'Admin',
      reasonForChange: 'Initial plan creation',
      changedFields: ['all']
    }
  ],
  lastModified: '2026-12-01T10:00:00.000Z',
  lastModifiedBy: 'Admin'
};

describe('US 4.1.4 - Operation Plan Service - Update Functionality', () => {
  let service: OperationPlanService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.oemApiBaseUrl}/api/operation-plans`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OperationPlanService]
    });
    service = TestBed.inject(OperationPlanService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('updateOperationPlan', () => {
    it('should update Operation Plan with crane assignment change', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-02',
        reasonForChange: 'CRANE-01 under maintenance',
        author: 'LogisticsOperator'
      };

      const expectedResponse: OperationPlan = {
        ...SAMPLE_OPERATION_PLAN,
        craneAssignment: 'CRANE-02',
        version: 2
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe((result: OperationPlan) => {
        expect(result).toEqual(expectedResponse);
        expect(result.craneAssignment).toBe('CRANE-02');
        expect(result.version).toBe(2);
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateRequest);
      req.flush(expectedResponse);
    });

    it('should update Operation Plan with timing adjustments', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        startTime: '2026-12-05T11:00:00.000Z',
        endTime: '2026-12-05T19:00:00.000Z',
        reasonForChange: 'Delayed vessel arrival',
        author: 'LogisticsOperator'
      };

      const expectedResponse: OperationPlan = {
        ...SAMPLE_OPERATION_PLAN,
        startTime: '2026-12-05T11:00:00.000Z',
        endTime: '2026-12-05T19:00:00.000Z',
        version: 2
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe((result: OperationPlan) => {
        expect(result.startTime).toBe('2026-12-05T11:00:00.000Z');
        expect(result.endTime).toBe('2026-12-05T19:00:00.000Z');
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      expect(req.request.method).toBe('PUT');
      req.flush(expectedResponse);
    });

    it('should update Operation Plan with staff reassignments', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        staffAssignments: ['STAFF-003', 'STAFF-004', 'STAFF-005'],
        reasonForChange: 'Staff reassignment for workload distribution',
        author: 'LogisticsOperator'
      };

      const expectedResponse: OperationPlan = {
        ...SAMPLE_OPERATION_PLAN,
        staffAssignments: ['STAFF-003', 'STAFF-004', 'STAFF-005'],
        version: 2
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe((result: OperationPlan) => {
        expect(result.staffAssignments).toEqual(['STAFF-003', 'STAFF-004', 'STAFF-005']);
        expect(result.staffAssignments.length).toBe(3);
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      expect(req.request.method).toBe('PUT');
      req.flush(expectedResponse);
    });

    it('should include force parameter when force=true', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-03',
        reasonForChange: 'Override conflict - urgent',
        author: 'LogisticsOperator',
        acknowledgeConflicts: true
      };

      service.updateOperationPlan(vvnId, updateRequest, true).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}?force=true`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.params.get('force')).toBe('true');
      req.flush(SAMPLE_OPERATION_PLAN);
    });

    it('should handle validation errors (400) when required fields are missing', () => {
      const vvnId = 123;
      const invalidRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-04',
        reasonForChange: '', // Missing required field
        author: 'LogisticsOperator'
      };

      const errorResponse = {
        message: 'Reason for change is required',
        status: 400
      };

      service.updateOperationPlan(vvnId, invalidRequest).subscribe(
        () => fail('should have failed with 400 error'),
        (error: any) => {
          expect(error.status).toBe(400);
          expect(error.error.message).toContain('Reason for change');
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      req.flush(errorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle conflict response (409) when inconsistencies are detected', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-BUSY',
        reasonForChange: 'Need this crane',
        author: 'LogisticsOperator'
      };

      const conflictResponse: ValidationResult = {
        isValid: false,
        inconsistencies: [
          {
            type: 'RESOURCE_CONFLICT',
            severity: 'High',
            description: 'CRANE-BUSY is already assigned',
            affectedResources: ['CRANE-BUSY'],
            relatedVVNs: ['VVN-456']
          }
        ],
        warnings: ['Resource conflict detected'],
        canProceedWithForce: true
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe(
        () => fail('should have failed with 409 error'),
        (error: any) => {
          expect(error.status).toBe(409);
          expect(error.error.inconsistencies).toBeDefined();
          expect(error.error.inconsistencies.length).toBeGreaterThan(0);
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      req.flush(conflictResponse, { status: 409, statusText: 'Conflict' });
    });

    it('should update change log after successful update', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-05',
        reasonForChange: 'Updated crane assignment',
        author: 'LogisticsOperator'
      };

      const updatedPlan: OperationPlan = {
        ...SAMPLE_OPERATION_PLAN,
        craneAssignment: 'CRANE-05',
        version: 2,
        changeLogs: [
          ...(SAMPLE_OPERATION_PLAN.changeLogs || []),
          {
            timestamp: new Date().toISOString(),
            author: 'LogisticsOperator',
            reasonForChange: 'Updated crane assignment',
            changedFields: ['craneAssignment']
          }
        ]
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe((result: OperationPlan) => {
        expect(result.changeLogs).toBeDefined();
        expect(result.changeLogs!.length).toBeGreaterThan(1);
        const lastLog = result.changeLogs![result.changeLogs!.length - 1];
        expect(lastLog.reasonForChange).toBe('Updated crane assignment');
        expect(lastLog.author).toBe('LogisticsOperator');
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      req.flush(updatedPlan);
    });
  });

  describe('validateChanges', () => {
    it('should validate changes before applying', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-06',
        reasonForChange: 'Testing validation',
        author: 'LogisticsOperator'
      };

      const validationResult: ValidationResult = {
        isValid: true,
        inconsistencies: [],
        warnings: [],
        canProceedWithForce: true
      };

      service.validateChanges(vvnId, updateRequest).subscribe((result: ValidationResult) => {
        expect(result.isValid).toBe(true);
        expect(result.inconsistencies.length).toBe(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}/validate`);
      expect(req.request.method).toBe('POST');
      req.flush(validationResult);
    });

    it('should return inconsistencies when validation fails', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-CONFLICT',
        startTime: '2026-12-05T14:00:00.000Z',
        endTime: '2026-12-05T16:00:00.000Z',
        reasonForChange: 'Testing conflict',
        author: 'LogisticsOperator'
      };

      const validationResult: ValidationResult = {
        isValid: false,
        inconsistencies: [
          {
            type: 'RESOURCE_CONFLICT',
            severity: 'High',
            description: 'CRANE-CONFLICT is unavailable during this period',
            affectedResources: ['CRANE-CONFLICT'],
            relatedVVNs: ['VVN-789']
          }
        ],
        warnings: ['Time slot conflict detected'],
        canProceedWithForce: true
      };

      service.validateChanges(vvnId, updateRequest).subscribe((result: ValidationResult) => {
        expect(result.isValid).toBe(false);
        expect(result.inconsistencies.length).toBeGreaterThan(0);
        expect(result.inconsistencies[0].type).toBe('RESOURCE_CONFLICT');
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}/validate`);
      req.flush(validationResult);
    });
  });

  describe('getChangeLogs', () => {
    it('should retrieve change logs for an Operation Plan', () => {
      const vvnId = 123;
      const changeLogs = [
        {
          timestamp: '2026-12-01T10:00:00.000Z',
          author: 'Admin',
          reasonForChange: 'Initial creation',
          changedFields: ['all']
        },
        {
          timestamp: '2026-12-02T14:00:00.000Z',
          author: 'LogisticsOperator',
          reasonForChange: 'Updated crane',
          changedFields: ['craneAssignment']
        }
      ];

      service.getChangeLogs(vvnId).subscribe((logs: any) => {
        expect(logs.length).toBe(2);
        expect(logs[1].author).toBe('LogisticsOperator');
        expect(logs[1].changedFields).toContain('craneAssignment');
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}/change-logs`);
      expect(req.request.method).toBe('GET');
      req.flush(changeLogs);
    });
  });

  describe('getByVvnId', () => {
    it('should retrieve Operation Plan by VVN ID', () => {
      const vvnId = 123;

      service.getByVvnId(vvnId).subscribe((plan: OperationPlan) => {
        expect(plan).toEqual(SAMPLE_OPERATION_PLAN);
        expect(plan.vvnId).toBe(123);
        expect(plan.craneAssignment).toBe('CRANE-01');
      });

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      expect(req.request.method).toBe('GET');
      req.flush(SAMPLE_OPERATION_PLAN);
    });
  });

  describe('getAvailableCranes', () => {
    it('should fetch available cranes for a time period', () => {
      const startTime = '2026-12-05T10:00:00.000Z';
      const endTime = '2026-12-05T18:00:00.000Z';
      const availableCranes = [
        { id: 'CRANE-01', name: 'Crane 1', capacity: 50 },
        { id: 'CRANE-02', name: 'Crane 2', capacity: 40 }
      ];

      service.getAvailableCranes(startTime, endTime).subscribe((cranes: any[]) => {
        expect(cranes.length).toBe(2);
        expect(cranes[0].id).toBe('CRANE-01');
      });

      // Match with regex to handle URL encoding differences
      const req = httpMock.expectOne((request) =>
        request.url.includes(`${baseUrl}/available-cranes`) &&
        request.method === 'GET' &&
        request.params.get('startTime') === startTime &&
        request.params.get('endTime') === endTime
      );
      expect(req.request.method).toBe('GET');
      req.flush(availableCranes);
    });
  });

  describe('getAvailableStaff', () => {
    it('should fetch available staff for a time period', () => {
      const startTime = '2026-12-05T10:00:00.000Z';
      const endTime = '2026-12-05T18:00:00.000Z';
      const availableStaff = [
        { id: 'STAFF-001', name: 'John Doe', role: 'Operator' },
        { id: 'STAFF-002', name: 'Jane Smith', role: 'Supervisor' }
      ];

      service.getAvailableStaff(startTime, endTime).subscribe((staff: any[]) => {
        expect(staff.length).toBe(2);
        expect(staff[0].id).toBe('STAFF-001');
      });

      // Match with regex to handle URL encoding differences
      const req = httpMock.expectOne((request) =>
        request.url.includes(`${baseUrl}/available-staff`) &&
        request.method === 'GET' &&
        request.params.get('startTime') === startTime &&
        request.params.get('endTime') === endTime
      );
      expect(req.request.method).toBe('GET');
      req.flush(availableStaff);
    });
  });

  describe('error handling', () => {
    it('should handle network errors', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-07',
        reasonForChange: 'Testing network error',
        author: 'LogisticsOperator'
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe(
        () => fail('should have failed with network error'),
        (error: any) => {
          expect(error.status).toBe(0);
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      req.error(new ProgressEvent('Network error'));
    });

    it('should handle server errors (500)', () => {
      const vvnId = 123;
      const updateRequest: UpdateOperationPlanRequest = {
        craneAssignment: 'CRANE-08',
        reasonForChange: 'Testing server error',
        author: 'LogisticsOperator'
      };

      service.updateOperationPlan(vvnId, updateRequest).subscribe(
        () => fail('should have failed with 500 error'),
        (error: any) => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(`${baseUrl}/${vvnId}`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});

