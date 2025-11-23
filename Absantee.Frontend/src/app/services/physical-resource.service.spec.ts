import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PhysicalResourceService } from '../admin/physical-resource/physical-resource.service';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Physical Resources (Priority 3)
 * Tests for REST API integration, filtering and searching
 */
describe('US 3.1.5: PhysicalResourceService - REST API Integration', () => {
  let service: PhysicalResourceService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockToken = 'mock-jwt-token';
  const apiUrl = `${environment.apiUrl}/physicalresource`;

  const mockPhysicalResource = {
    id: 1,
    code: 'CRANE-001',
    description: 'Fixed Container Crane',
    kind: 'FixedCrane',
    operationalCapacityValue: 50,
    operationalCapacityUnit: 'tons',
    assignedArea: 'Terminal A',
    status: 'Active',
    setupTimeMinutes: 30,
    qualificationIds: [1, 2, 3]
  };

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        PhysicalResourceService,
        { provide: AuthService, useValue: authSpy }
      ]
    });

    service = TestBed.inject(PhysicalResourceService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    authServiceSpy.getAccessToken.and.returnValue(mockToken);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Data Fetching from REST API', () => {
    it('should fetch all physical resources from REST API', () => {
      const mockResources = [mockPhysicalResource];

      service.list().subscribe(data => {
        expect(data).toEqual(mockResources);
        expect(data.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush(mockResources);
    });

    it('should fetch single physical resource by ID from REST API', () => {
      const id = 1;
      service.getById(id).subscribe(data => {
        expect(data.id).toBe(id);
        expect(data.code).toBe('CRANE-001');
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockPhysicalResource);
    });

    it('should fetch physical resource by code from REST API', () => {
      const code = 'CRANE-001';
      service.getByCode(code).subscribe(data => {
        expect(data.code).toBe(code);
      });

      const req = httpMock.expectOne(`${apiUrl}/code/${code}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockPhysicalResource);
    });
  });

  describe('Filtering and Searching', () => {
    it('should filter resources by code', () => {
      const filters = { code: 'CRANE' };
      service.list(filters).subscribe(data => {
        expect(data.length).toBeGreaterThan(0);
      });

      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('code');
      });
      expect(req.request.params.get('code')).toBe('CRANE');
      req.flush([mockPhysicalResource]);
    });

    it('should filter resources by description', () => {
      const filters = { description: 'Container' };
      service.list(filters).subscribe(data => {
        expect(data[0].description).toContain('Container');
      });

      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('description');
      });
      expect(req.request.params.get('description')).toBe('Container');
      req.flush([mockPhysicalResource]);
    });

    it('should filter resources by kind', () => {
      const filters = { kind: 'FixedCrane' };
      service.list(filters).subscribe(data => {
        expect(data[0].kind).toBe('FixedCrane');
      });

      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('kind');
      });
      expect(req.request.params.get('kind')).toBe('FixedCrane');
      req.flush([mockPhysicalResource]);
    });

    it('should filter resources by status', () => {
      const filters = { status: 'Active' };
      service.list(filters).subscribe(data => {
        expect(data[0].status).toBe('Active');
      });

      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('status');
      });
      expect(req.request.params.get('status')).toBe('Active');
      req.flush([mockPhysicalResource]);
    });

    it('should support multiple filters simultaneously', () => {
      const filters = { code: 'CRANE', kind: 'FixedCrane', status: 'Active' };
      service.list(filters).subscribe();

      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl &&
               request.params.has('code') &&
               request.params.has('kind') &&
               request.params.has('status');
      });
      expect(req.request.params.get('code')).toBe('CRANE');
      expect(req.request.params.get('kind')).toBe('FixedCrane');
      expect(req.request.params.get('status')).toBe('Active');
      req.flush([mockPhysicalResource]);
    });

    it('should return empty array when no matches found', () => {
      const filters = { code: 'NONEXISTENT' };
      service.list(filters).subscribe(data => {
        expect(data.length).toBe(0);
      });

      const req = httpMock.expectOne((request) => request.url === apiUrl);
      req.flush([]);
    });
  });

  describe('Data Persistence to REST API', () => {
    it('should create physical resource via REST API', () => {
      const newResource = {
        code: 'TRUCK-005',
        description: 'Heavy Duty Truck',
        kind: 'Truck',
        operationalCapacityValue: 20,
        operationalCapacityUnit: 'tons',
        assignedArea: 'Yard B',
        status: 'Active',
        setupTimeMinutes: 10,
        qualificationIds: [1, 2]
      };

      service.create(newResource).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newResource);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ id: 99, ...newResource });
    });

    it('should update physical resource via REST API', () => {
      const id = 1;
      const updateData = {
        code: 'CRANE-001',
        description: 'Updated Fixed Container Crane',
        kind: 'FixedCrane',
        operationalCapacityValue: 60,
        operationalCapacityUnit: 'tons',
        assignedArea: 'Terminal A',
        status: 'Active',
        setupTimeMinutes: 25,
        qualificationIds: [1, 2, 3, 4]
      };

      service.update(id, updateData).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush({ id, ...updateData });
    });

    it('should delete physical resource via REST API', () => {
      const id = 1;

      service.delete(id).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should update resource status via REST API', () => {
      const id = 1;
      const newStatus = 'Maintenance';

      service.updateStatus(id, newStatus).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}/status`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ status: newStatus });
      req.flush({ ...mockPhysicalResource, status: newStatus });
    });
  });

  describe('Field Validation Support', () => {
    it('should persist resource with all required fields', () => {
      const completeResource = {
        code: 'FORK-010',
        description: 'Forklift Type A',
        kind: 'Forklift',
        operationalCapacityValue: 5,
        operationalCapacityUnit: 'tons',
        assignedArea: 'Warehouse C',
        status: 'Active',
        setupTimeMinutes: 5,
        qualificationIds: [5]
      };

      service.create(completeResource).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.code).toBe('FORK-010');
      expect(req.request.body.kind).toBe('Forklift');
      expect(req.request.body.status).toBe('Active');
      req.flush(completeResource);
    });

    it('should handle resource with multiple qualification IDs', () => {
      const resource = {
        ...mockPhysicalResource,
        qualificationIds: [1, 2, 3, 4, 5]
      };

      service.create(resource).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.qualificationIds.length).toBe(5);
      req.flush(resource);
    });

    it('should handle resource with non-negative operational capacity', () => {
      const resource = {
        ...mockPhysicalResource,
        operationalCapacityValue: 100
      };

      service.create(resource).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.operationalCapacityValue).toBeGreaterThanOrEqual(0);
      req.flush(resource);
    });

    it('should handle resource with non-negative setup time', () => {
      const resource = {
        ...mockPhysicalResource,
        setupTimeMinutes: 45
      };

      service.create(resource).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.setupTimeMinutes).toBeGreaterThanOrEqual(0);
      req.flush(resource);
    });
  });

  describe('Authorization Headers', () => {
    it('should include Bearer token in all requests', () => {
      service.list().subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush([]);
    });

    it('should include Content-Type header in POST requests', () => {
      const data = { code: 'TEST', description: 'Test', kind: 'Truck' };
      service.create(data as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });

    it('should include Content-Type header in PUT requests', () => {
      const data = { code: 'TEST', description: 'Test', kind: 'Truck' };
      service.update(1, data as any).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error when resource not found', () => {
      service.getById(999).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/999`);
      req.flush({ error: 'Not found' }, { status: 404, statusText: 'Not Found' });
    });

    it('should handle 403 error when unauthorized to create', () => {
      service.create({} as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(403);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });
    });

    it('should handle validation errors on create', () => {
      const invalidData = { code: '', description: '' };
      service.create(invalidData as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush(
        { error: 'Validation failed', details: ['Code is required'] },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle duplicate code error', () => {
      const duplicate = { code: 'CRANE-001' };
      service.create(duplicate as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(409);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Resource with this code already exists' }, { status: 409, statusText: 'Conflict' });
    });

    it('should handle server errors', () => {
      service.list().subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('Different Resource Kinds', () => {
    const resourceKinds = ['FixedCrane', 'MobileCrane', 'Truck', 'Forklift', 'ReachStacker', 'StraddleCarrier'];

    resourceKinds.forEach(kind => {
      it(`should handle ${kind} resource type`, () => {
        const resource = { ...mockPhysicalResource, kind };
        service.create(resource).subscribe();
        const req = httpMock.expectOne(apiUrl);
        expect(req.request.body.kind).toBe(kind);
        req.flush(resource);
      });
    });
  });

  describe('Status Transitions', () => {
    const statuses = ['Active', 'Inactive', 'Maintenance', 'UnderMaintenance'];

    statuses.forEach(status => {
      it(`should update resource status to ${status}`, () => {
        service.updateStatus(1, status).subscribe();
        const req = httpMock.expectOne(`${apiUrl}/1/status`);
        expect(req.request.body.status).toBe(status);
        req.flush({ ...mockPhysicalResource, status });
      });
    });
  });

  describe('Capacity Units', () => {
    const units = ['tons', 'kg', 'containers/hour', 'TEU/hour'];

    units.forEach(unit => {
      it(`should handle operational capacity unit: ${unit}`, () => {
        const resource = { ...mockPhysicalResource, operationalCapacityUnit: unit };
        service.create(resource).subscribe();
        const req = httpMock.expectOne(apiUrl);
        expect(req.request.body.operationalCapacityUnit).toBe(unit);
        req.flush(resource);
      });
    });
  });
});

