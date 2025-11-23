import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StorageAreaService } from '../admin/storageArea/storage-area.service';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Storage Areas (Priority 2)
 * Tests for REST API integration, filtering and searching
 */
describe('US 3.1.5: StorageAreaService - REST API Integration', () => {
  let service: StorageAreaService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockToken = 'mock-jwt-token';
  const apiUrl = `${environment.apiUrl}/storageareas`;

  const mockStorageArea = {
    id: 1,
    name: 'Warehouse A',
    type: 'Warehouse',
    location: 'North Port',
    maxCapacity: 10000,
    currentOccupancy: 5000,
    servedDocks: [1, 2],
    distancesToDocks: { 'Dock 1': 100, 'Dock 2': 200 },
    complementaryInfo: 'Main warehouse for containers'
  };

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        StorageAreaService,
        { provide: AuthService, useValue: authSpy }
      ]
    });

    service = TestBed.inject(StorageAreaService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    authServiceSpy.getAccessToken.and.returnValue(mockToken);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Data Fetching from REST API', () => {
    it('should fetch all storage areas from REST API', () => {
      const mockAreas = [mockStorageArea];

      service.list().subscribe(data => {
        expect(data).toEqual(mockAreas);
        expect(data.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush(mockAreas);
    });

    it('should fetch single storage area by ID from REST API', () => {
      const id = 1;
      service.getById(id).subscribe(data => {
        expect(data.id).toBe(id);
        expect(data.name).toBe('Warehouse A');
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockStorageArea);
    });
  });

  describe('Filtering and Searching', () => {
    it('should support searching by name', () => {
      const searchTerm = 'Warehouse';
      service.list(searchTerm).subscribe(data => {
        expect(data.length).toBeGreaterThan(0);
      });

      const req = httpMock.expectOne(`${apiUrl}?search=${searchTerm}`);
      expect(req.request.method).toBe('GET');
      req.flush([mockStorageArea]);
    });

    it('should filter storage areas by type', () => {
      service.list('Warehouse').subscribe(data => {
        expect(data[0].type).toBe('Warehouse');
      });

      const req = httpMock.expectOne(`${apiUrl}?search=Warehouse`);
      req.flush([mockStorageArea]);
    });

    it('should filter storage areas by location', () => {
      service.list('North').subscribe(data => {
        expect(data[0].location).toContain('North');
      });

      const req = httpMock.expectOne(`${apiUrl}?search=North`);
      req.flush([mockStorageArea]);
    });

    it('should return empty array when no matches found', () => {
      service.list('NonExistent').subscribe(data => {
        expect(data.length).toBe(0);
      });

      const req = httpMock.expectOne(`${apiUrl}?search=NonExistent`);
      req.flush([]);
    });

    it('should handle empty search query', () => {
      service.list('').subscribe(data => {
        expect(data).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}?search=`);
      req.flush([mockStorageArea]);
    });
  });

  describe('Data Persistence to REST API', () => {
    it('should create storage area via REST API', () => {
      const newArea = {
        Id: 10,
        Name: 'New Warehouse',
        Type: 'Warehouse',
        Location: 'East Port',
        MaxCapacity: 5000,
        CurrentOccupancy: 0,
        ServedDocks: [1, 2],
        DistancesToDocks: { 'Dock 1': 150, 'Dock 2': 250 },
        ComplementaryInfo: 'New facility'
      };

      service.create(newArea).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newArea);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(newArea);
    });

    it('should update storage area via REST API', () => {
      const id = 1;
      const updateData = {
        Id: id,
        Name: 'Updated Warehouse',
        Type: 'Warehouse',
        Location: 'North Port',
        MaxCapacity: 12000,
        CurrentOccupancy: 6000,
        ServedDocks: [1, 2, 3],
        DistancesToDocks: { 'Dock 1': 100, 'Dock 2': 200, 'Dock 3': 300 },
        ComplementaryInfo: 'Updated info'
      };

      service.update(id, updateData).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(updateData);
    });

    it('should delete storage area via REST API', () => {
      const id = 1;

      service.delete(id).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });
  });

  describe('Field Validation Support', () => {
    it('should persist storage area with all required fields', () => {
      const completeArea = {
        Id: 5,
        Name: 'Complete Warehouse',
        Type: 'Warehouse',
        Location: 'South Port',
        MaxCapacity: 8000,
        CurrentOccupancy: 2000,
        ServedDocks: [3],
        DistancesToDocks: { 'Dock 3': 180 },
        ComplementaryInfo: 'Complete data'
      };

      service.create(completeArea).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.Name).toBe('Complete Warehouse');
      expect(req.request.body.Type).toBe('Warehouse');
      expect(req.request.body.Location).toBe('South Port');
      expect(req.request.body.ServedDocks).toEqual([3]);
      req.flush(completeArea);
    });

    it('should handle storage area with multiple served docks', () => {
      const multiDockArea = {
        ...mockStorageArea,
        servedDocks: [1, 2, 3, 4],
        distancesToDocks: {
          'Dock 1': 100,
          'Dock 2': 200,
          'Dock 3': 300,
          'Dock 4': 400
        }
      };

      service.create(multiDockArea as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.servedDocks.length).toBe(4);
      req.flush(multiDockArea);
    });

    it('should handle storage area with non-negative capacity values', () => {
      const area = {
        ...mockStorageArea,
        maxCapacity: 15000,
        currentOccupancy: 7500
      };

      service.create(area as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.maxCapacity).toBeGreaterThanOrEqual(0);
      expect(req.request.body.currentOccupancy).toBeGreaterThanOrEqual(0);
      req.flush(area);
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
      const data = { Name: 'Test', Type: 'Warehouse', Location: 'Test' };
      service.create(data as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });

    it('should include Content-Type header in PUT requests', () => {
      const data = { Id: 1, Name: 'Test', Type: 'Warehouse', Location: 'Test' };
      service.update(1, data as any).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error when storage area not found', () => {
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
      const invalidData = { Name: '', Type: '' };
      service.create(invalidData as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush(
        { error: 'Validation failed', details: ['Name is required', 'Type is required'] },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle duplicate ID error', () => {
      const duplicateArea = { Id: 1, Name: 'Duplicate' };
      service.create(duplicateArea as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(409);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Storage area with this ID already exists' }, { status: 409, statusText: 'Conflict' });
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

  describe('Complex Data Structures', () => {
    it('should handle distances to docks as key-value pairs', () => {
      const area = {
        ...mockStorageArea,
        distancesToDocks: {
          'Dock 1': 100,
          'Dock 2': 200,
          'Dock 3': 300
        }
      };

      service.create(area as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(Object.keys(req.request.body.distancesToDocks).length).toBe(3);
      expect(req.request.body.distancesToDocks['Dock 1']).toBe(100);
      req.flush(area);
    });

    it('should handle different storage area types', () => {
      const types = ['Warehouse', 'Yard', 'ColdStorage', 'HazardousStorage'];
      types.forEach(type => {
        const area = { ...mockStorageArea, type };
        service.create(area as any).subscribe();
        const req = httpMock.expectOne(apiUrl);
        expect(req.request.body.type).toBe(type);
        req.flush(area);
      });
    });

    it('should handle optional complementary info', () => {
      const areaWithInfo = { ...mockStorageArea, complementaryInfo: 'Extra details here' };
      service.create(areaWithInfo as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.complementaryInfo).toBe('Extra details here');
      req.flush(areaWithInfo);
    });

    it('should handle storage area without complementary info', () => {
      const areaWithoutInfo = { ...mockStorageArea, complementaryInfo: '' };
      service.create(areaWithoutInfo as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.complementaryInfo).toBe('');
      req.flush(areaWithoutInfo);
    });
  });
});

