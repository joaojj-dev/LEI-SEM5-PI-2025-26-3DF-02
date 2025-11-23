import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DockService } from '../admin/dock/dock.service';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Docks (Priority 4)
 * Tests for REST API integration, filtering and searching
 */
describe('US 3.1.5: DockService - REST API Integration', () => {
  let service: DockService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockToken = 'mock-jwt-token';
  const apiUrl = `${environment.apiUrl}/docks`;

  const mockDock = {
    id: 1,
    name: 'Dock Alpha',
    capacity: 5000,
    location: 'North Terminal',
    maxVesselLength: 350,
    maxVesselWidth: 50,
    maxVesselDraft: 15,
    availability: true
  };

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DockService,
        { provide: AuthService, useValue: authSpy }
      ]
    });

    service = TestBed.inject(DockService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    authServiceSpy.getAccessToken.and.returnValue(mockToken);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Data Fetching from REST API', () => {
    it('should fetch all docks from REST API', () => {
      const mockDocks = [mockDock];

      service.getAll().subscribe(data => {
        expect(data).toEqual(mockDocks);
        expect(data.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush(mockDocks);
    });

    it('should fetch single dock by ID from REST API', () => {
      const id = 1;
      service.getById(id).subscribe(data => {
        expect(data.id).toBe(id);
        expect(data.name).toBe('Dock Alpha');
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockDock);
    });
  });

  describe('Filtering and Searching', () => {
    it('should filter docks by name', () => {
      service.getAll('Alpha').subscribe(data => {
        expect(data[0].name).toContain('Alpha');
      });

      const req = httpMock.expectOne(`${apiUrl}?search=Alpha`);
      expect(req.request.method).toBe('GET');
      req.flush([mockDock]);
    });

    it('should filter docks by location', () => {
      service.getAll('North').subscribe(data => {
        expect(data[0].location).toContain('North');
      });

      const req = httpMock.expectOne(`${apiUrl}?search=North`);
      req.flush([mockDock]);
    });

    it('should filter docks by availability', () => {
      service.getAvailable().subscribe(data => {
        expect(data.every(d => d.availability === true)).toBeTrue();
      });

      const req = httpMock.expectOne(`${apiUrl}/available`);
      req.flush([mockDock]);
    });

    it('should return empty array when no matches found', () => {
      service.getAll('Nonexistent').subscribe(data => {
        expect(data.length).toBe(0);
      });

      const req = httpMock.expectOne(`${apiUrl}?search=Nonexistent`);
      req.flush([]);
    });
  });

  describe('Data Persistence to REST API', () => {
    it('should create dock via REST API', () => {
      const newDock = {
        name: 'Dock Beta',
        capacity: 6000,
        location: 'South Terminal',
        maxVesselLength: 400,
        maxVesselWidth: 60,
        maxVesselDraft: 18,
        availability: true
      };

      service.create(newDock).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newDock);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ id: 2, ...newDock });
    });

    it('should update dock via REST API', () => {
      const id = 1;
      const updateData = {
        name: 'Dock Alpha Updated',
        capacity: 5500,
        location: 'North Terminal',
        maxVesselLength: 360,
        maxVesselWidth: 55,
        maxVesselDraft: 16,
        availability: true
      };

      service.update(id, updateData).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush({ id, ...updateData });
    });

    it('should delete dock via REST API', () => {
      const id = 1;

      service.delete(id).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should update dock availability via REST API', () => {
      const id = 1;
      const availability = false;

      service.updateAvailability(id, availability).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}/availability`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ availability });
      req.flush({ ...mockDock, availability });
    });
  });

  describe('Field Validation Support', () => {
    it('should persist dock with all required fields', () => {
      const completeDock = {
        name: 'Dock Complete',
        capacity: 7000,
        location: 'East Terminal',
        maxVesselLength: 380,
        maxVesselWidth: 58,
        maxVesselDraft: 17,
        availability: true
      };

      service.create(completeDock).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.name).toBe('Dock Complete');
      expect(req.request.body.capacity).toBe(7000);
      expect(req.request.body.location).toBe('East Terminal');
      req.flush(completeDock);
    });

    it('should handle dock with positive capacity', () => {
      const dock = { ...mockDock, capacity: 10000 };
      service.create(dock).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.capacity).toBeGreaterThan(0);
      req.flush(dock);
    });

    it('should handle dock with positive vessel dimensions', () => {
      const dock = {
        ...mockDock,
        maxVesselLength: 400,
        maxVesselWidth: 65,
        maxVesselDraft: 20
      };
      service.create(dock).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.maxVesselLength).toBeGreaterThan(0);
      expect(req.request.body.maxVesselWidth).toBeGreaterThan(0);
      expect(req.request.body.maxVesselDraft).toBeGreaterThan(0);
      req.flush(dock);
    });
  });

  describe('Authorization Headers', () => {
    it('should include Bearer token in all requests', () => {
      service.getAll().subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush([]);
    });

    it('should include Content-Type header in POST requests', () => {
      const data = { name: 'Test', capacity: 1000, location: 'Test' };
      service.create(data as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error when dock not found', () => {
      service.getById(999).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/999`);
      req.flush({ error: 'Not found' }, { status: 404, statusText: 'Not Found' });
    });

    it('should handle 403 error when unauthorized', () => {
      service.create({} as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(403);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });
    });

    it('should handle validation errors', () => {
      const invalidData = { name: '', capacity: -100 };
      service.create(invalidData as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush(
        { error: 'Validation failed', details: ['Name is required', 'Capacity must be positive'] },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle server errors', () => {
      service.getAll().subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('Availability Management', () => {
    it('should fetch only available docks', () => {
      const availableDocks = [mockDock, { ...mockDock, id: 2, name: 'Dock Beta' }];
      service.getAvailable().subscribe(data => {
        expect(data.length).toBe(2);
        expect(data.every(d => d.availability)).toBeTrue();
      });

      const req = httpMock.expectOne(`${apiUrl}/available`);
      req.flush(availableDocks);
    });

    it('should update dock to unavailable', () => {
      service.updateAvailability(1, false).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/1/availability`);
      expect(req.request.body.availability).toBeFalse();
      req.flush({ ...mockDock, availability: false });
    });

    it('should update dock to available', () => {
      service.updateAvailability(1, true).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/1/availability`);
      expect(req.request.body.availability).toBeTrue();
      req.flush({ ...mockDock, availability: true });
    });
  });
});

