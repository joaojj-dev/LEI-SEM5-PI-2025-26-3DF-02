import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { IncidentTypeService } from './incident-type.service';
import { IncidentTypeRequest } from './incident-type.model';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';

const BASE = `${environment.oemApiBaseUrl}/api/incident-types`;

describe('US 4.1.12 - Incident Type Service', () => {
  let service: IncidentTypeService;
  let httpMock: HttpTestingController;
  const mockAuth: Partial<AuthService> = {
    getAccessToken: () => 'test-token'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        IncidentTypeService,
        { provide: AuthService, useValue: mockAuth }
      ]
    });
    service = TestBed.inject(IncidentTypeService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.setItem('access_token', 'test-token');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should query incident types with parent filter and rootsOnly flag', () => {
    const parentId = '2e0376fd-cf82-4f82-ac15-cb0048850edd';

    service.getAll({ parentId, rootsOnly: true }).subscribe((items) => {
      expect(items.length).toBe(1);
      expect(items[0].code).toBe('T-INC862');
      expect(items[0].parentIncidentTypeId).toBe(parentId);
    });

    const req = httpMock.expectOne(`${BASE}?parentId=${parentId}&rootsOnly=true`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush([
      {
        code: 'T-INC862',
        name: 'Equipment Failure 101',
        severity: 'Major',
        description: 'Crane stopped',
        parentIncidentTypeId: parentId,
        id: '53ff31d0-b7ad-4a83-b9b8-66f32427f6c6'
      }
    ]);
  });

  it('should create a new incident type with required fields', () => {
    const request: IncidentTypeRequest = {
      code: 'T-INC999',
      name: 'Operational Failure',
      description: 'Test desc',
      severity: 'Critical',
      parentIncidentTypeId: null
    };

    service.create(request).subscribe((created) => {
      expect(created.code).toBe(request.code);
      expect(created.severity).toBe('Critical');
    });

    const req = httpMock.expectOne(BASE);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush({ ...request, id: 'new-id' });
  });

  it('should send delete with code and auth header', () => {
    service.delete('T-INC001').subscribe(() => {
      // noop
    });

    const req = httpMock.expectOne(`${BASE}/T-INC001`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush({});
  });

  it('should surface API errors (e.g., duplicate code)', () => {
    const request: IncidentTypeRequest = {
      code: 'T-INC001',
      name: 'Dup',
      description: 'dup',
      severity: 'Major',
      parentIncidentTypeId: null
    };

    service.create(request).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(400);
      },
    });

    const req = httpMock.expectOne(BASE);
    req.flush({ message: 'Code must be unique' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should update an incident type by code', () => {
    const update = { name: 'Updated', severity: 'Minor', description: 'upd' };

    service.update('T-INC001', update).subscribe(() => {
      // noop
    });

    const req = httpMock.expectOne(`${BASE}/code/T-INC001`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(update);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush({});
  });

  it('should propagate delete error when type has children', () => {
    service.delete('T-INC-PARENT').subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect([400, 409].includes(err.status)).toBeTrue();
      },
    });

    const req = httpMock.expectOne(`${BASE}/T-INC-PARENT`);
    req.flush({ message: 'Cannot delete an incident type that has child types.' }, { status: 409, statusText: 'Conflict' });
  });

  it('should propagate update error on invalid parent/cycle', () => {
    const update = { parentIncidentTypeId: 'child-id' };

    service.update('T-INC001', update).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect([400, 404].includes(err.status)).toBeTrue();
      },
    });

    const req = httpMock.expectOne(`${BASE}/code/T-INC001`);
    req.flush({ message: 'Invalid hierarchy' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should propagate invalid severity error (400)', () => {
    const badRequest: IncidentTypeRequest = {
      code: 'T-INC-BAD',
      name: 'Bad',
      description: 'Bad severity',
      severity: 'Low' as any,
      parentIncidentTypeId: null
    };

    service.create(badRequest).subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(400);
      },
    });

    const req = httpMock.expectOne(BASE);
    req.flush({ message: 'Severity must be one of Minor, Major, or Critical.' }, { status: 400, statusText: 'Bad Request' });
  });

  it('should surface 401 when no auth token present', () => {
    localStorage.removeItem('access_token');
    (mockAuth as any).getAccessToken = () => '';

    service.getAll().subscribe({
      next: () => fail('expected error'),
      error: (err) => {
        expect(err.status).toBe(401);
      },
    });

    const req = httpMock.expectOne(BASE);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  });
});
