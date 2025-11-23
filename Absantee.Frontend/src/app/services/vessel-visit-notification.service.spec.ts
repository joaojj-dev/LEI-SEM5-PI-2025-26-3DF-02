import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VesselVisitNotificationService } from '../admin/vessel-visit-notification/vessel-visit-notification.service';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Vessel Visit Notifications (Priority 1)
 * Tests for REST API integration, data fetching and persistence
 */
describe('US 3.1.5: VesselVisitNotificationService - REST API Integration', () => {
  let service: VesselVisitNotificationService;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockToken = 'mock-jwt-token';
  const apiUrl = `${environment.apiUrl}/vesselvisitnotifications`;

  const mockNotification = {
    id: 1,
    vesselId: 10,
    vesselName: 'MV Test Ship',
    representativeId: 5,
    preferredDockId: 2,
    estimatedArrival: '2025-01-15T10:00:00Z',
    estimatedDeparture: '2025-01-16T10:00:00Z',
    status: 'Pending',
    cargoManifest: {
      containersToUnload: [
        { containerId: 'CONT001', type: '20ft', weightKg: 15000, bay: 1, row: 2, tier: 3 }
      ],
      containersToLoad: []
    },
    crewList: [
      { name: 'Captain Smith', citizenId: '123456', nationality: 'USA' }
    ]
  };

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getAccessToken']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        VesselVisitNotificationService,
        { provide: AuthService, useValue: authSpy }
      ]
    });

    service = TestBed.inject(VesselVisitNotificationService);
    httpMock = TestBed.inject(HttpTestingController);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    authServiceSpy.getAccessToken.and.returnValue(mockToken);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Data Fetching from REST API', () => {
    it('should fetch all notifications from REST API', () => {
      const mockNotifications = [mockNotification];

      service.getAll().subscribe(data => {
        expect(data).toEqual(mockNotifications);
        expect(data.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush(mockNotifications);
    });

    it('should fetch notifications by status from REST API', () => {
      const status = 'Pending';
      service.getByStatus(status).subscribe(data => {
        expect(data.length).toBe(1);
        expect(data[0].status).toBe('Pending');
      });

      const req = httpMock.expectOne(`${apiUrl}/status/${status}`);
      expect(req.request.method).toBe('GET');
      req.flush([mockNotification]);
    });

    it('should fetch notifications by vessel ID from REST API', () => {
      const vesselId = 10;
      service.getByVesselId(vesselId).subscribe(data => {
        expect(data[0].vesselId).toBe(vesselId);
      });

      const req = httpMock.expectOne(`${apiUrl}/vessel/${vesselId}`);
      expect(req.request.method).toBe('GET');
      req.flush([mockNotification]);
    });

    it('should fetch notifications by representative ID from REST API', () => {
      const repId = 5;
      service.getByRepresentativeId(repId).subscribe(data => {
        expect(data[0].representativeId).toBe(repId);
      });

      const req = httpMock.expectOne(`${apiUrl}/representative/${repId}`);
      expect(req.request.method).toBe('GET');
      req.flush([mockNotification]);
    });

    it('should fetch notifications by organization ID from REST API', () => {
      const orgId = 3;
      service.getByOrganizationId(orgId).subscribe(data => {
        expect(data).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/organization/${orgId}`);
      expect(req.request.method).toBe('GET');
      req.flush([mockNotification]);
    });

    it('should fetch single notification by ID from REST API', () => {
      const id = 1;
      service.getById(id).subscribe(data => {
        expect(data.id).toBe(id);
        expect(data.vesselName).toBe('MV Test Ship');
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockNotification);
    });
  });

  describe('Data Persistence to REST API', () => {
    it('should create notification via REST API', () => {
      const newNotification = {
        vesselId: 10,
        representativeId: 5,
        preferredDockId: 2,
        estimatedArrival: '2025-01-15T10:00:00Z',
        estimatedDeparture: '2025-01-16T10:00:00Z',
        cargoManifest: {
          containersToUnload: [],
          containersToLoad: []
        },
        crewList: []
      };

      service.create(newNotification).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newNotification);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ id: 99, ...newNotification });
    });

    it('should update notification via REST API', () => {
      const id = 1;
      const updateData = {
        vesselId: 10,
        representativeId: 5,
        preferredDockId: 3,
        estimatedArrival: '2025-01-20T10:00:00Z',
        estimatedDeparture: '2025-01-21T10:00:00Z',
        cargoManifest: { containersToUnload: [], containersToLoad: [] },
        crewList: []
      };

      service.update(id, updateData).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush({ id, ...updateData });
    });

    it('should delete notification via REST API', () => {
      const id = 1;

      service.delete(id).subscribe(response => {
        expect(response).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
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
      const data = { vesselId: 1, representativeId: 1, preferredDockId: 1 };
      service.create(data as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error when notification not found', () => {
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

    it('should handle validation errors on create', () => {
      const invalidData = { vesselId: null };
      service.create(invalidData as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Validation failed' }, { status: 400, statusText: 'Bad Request' });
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

  describe('Filtering Support', () => {
    it('should support filtering by multiple status values', () => {
      const statuses = ['Pending', 'Approved', 'Rejected'];
      statuses.forEach(status => {
        service.getByStatus(status).subscribe();
        const req = httpMock.expectOne(`${apiUrl}/status/${status}`);
        expect(req.request.method).toBe('GET');
        req.flush([]);
      });
    });

    it('should support filtering by vessel with numeric ID', () => {
      const vesselIds = [1, 10, 100];
      vesselIds.forEach(id => {
        service.getByVesselId(id).subscribe();
        const req = httpMock.expectOne(`${apiUrl}/vessel/${id}`);
        expect(req.request.method).toBe('GET');
        req.flush([]);
      });
    });
  });

  describe('Complex Data Structures', () => {
    it('should handle cargo manifest with containers to unload', () => {
      const notificationWithCargo = {
        ...mockNotification,
        cargoManifest: {
          containersToUnload: [
            { containerId: 'CONT001', type: '20ft', weightKg: 15000, bay: 1, row: 2, tier: 3 },
            { containerId: 'CONT002', type: '40ft', weightKg: 25000, bay: 2, row: 1, tier: 1 }
          ],
          containersToLoad: []
        }
      };

      service.create(notificationWithCargo as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.cargoManifest.containersToUnload.length).toBe(2);
      req.flush(notificationWithCargo);
    });

    it('should handle cargo manifest with containers to load', () => {
      const notificationWithCargo = {
        ...mockNotification,
        cargoManifest: {
          containersToUnload: [],
          containersToLoad: [
            { containerId: 'LOAD001', type: '20ft', weightKg: 10000, bay: 3, row: 2, tier: 2 }
          ]
        }
      };

      service.create(notificationWithCargo as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.cargoManifest.containersToLoad.length).toBe(1);
      req.flush(notificationWithCargo);
    });

    it('should handle crew list with multiple members', () => {
      const notificationWithCrew = {
        ...mockNotification,
        crewList: [
          { name: 'Captain Smith', citizenId: '123456', nationality: 'USA' },
          { name: 'First Officer Jones', citizenId: '789012', nationality: 'UK' },
          { name: 'Engineer Brown', citizenId: '345678', nationality: 'Canada' }
        ]
      };

      service.create(notificationWithCrew as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.crewList.length).toBe(3);
      req.flush(notificationWithCrew);
    });
  });
});

