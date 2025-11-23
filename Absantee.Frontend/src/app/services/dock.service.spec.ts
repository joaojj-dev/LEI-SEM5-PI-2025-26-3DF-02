import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DockDto, DockService } from '../admin/dock/dock.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Docks (Priority 4)
 * Verifies REST calls, filtering and DTO mapping used by the SPA forms.
 */
describe('US 3.1.5: DockService - REST API integration', () => {
  let service: DockService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/dock`;
  const apiDock = {
    Id: 1,
    Name: 'Dock Alpha',
    Location: 'North Terminal',
    Length: 320,
    Depth: 14,
    MaxDraft: 10,
    AllowedVesselTypeNames: ['Cargo'],
    CreatedTime: '2024-01-01T00:00:00Z',
    UpdatedTime: '2024-01-02T00:00:00Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DockService]
    });

    service = TestBed.inject(DockService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should list docks without filters and map DTO fields', () => {
    service.list().subscribe((docks: DockDto[]) => {
      expect(docks.length).toBe(1);
      expect(docks[0]).toEqual({
        id: 1,
        name: 'Dock Alpha',
        location: 'North Terminal',
        length: 320,
        depth: 14,
        maxDraft: 10,
        allowedVesselTypeNames: ['Cargo'],
        createdTime: '2024-01-01T00:00:00Z',
        updatedTime: '2024-01-02T00:00:00Z'
      });
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([apiDock]);
  });

  it('should call search endpoint with filters', () => {
    const filters = { name: 'Alpha', location: 'North', vesselTypeName: 'Cargo' };

    service.list(filters).subscribe();

    const req = httpMock.expectOne(r => r.url === `${baseUrl}/search`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('name')).toBe('Alpha');
    expect(req.request.params.get('location')).toBe('North');
    expect(req.request.params.get('vesselTypeName')).toBe('Cargo');
    req.flush([]);
  });

  it('getAll should proxy to list()', () => {
    service.getAll().subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should get dock by id and map uppercase payload', () => {
    service.getById(5).subscribe(dock => {
      expect(dock.id).toBe(5);
      expect(dock.maxDraft).toBe(11);
      expect(dock.allowedVesselTypeNames).toEqual([]);
    });

    const req = httpMock.expectOne(`${baseUrl}/5`);
    expect(req.request.method).toBe('GET');
    req.flush({ ...apiDock, Id: 5, MaxDraft: 11, AllowedVesselTypeNames: undefined });
  });

  it('should create dock and return mapped response', () => {
    const payload = { name: 'Dock Beta', length: 200, depth: 10, maxDraft: 8 };

    service.create(payload).subscribe(dock => {
      expect(dock.name).toBe('Dock Beta');
      expect(dock.length).toBe(200);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ Id: 10, Name: 'Dock Beta', Length: 200, Depth: 10, MaxDraft: 8 });
  });

  it('should update dock and map response', () => {
    const payload = { name: 'Dock Alpha Updated', length: 330 };

    service.update(1, payload).subscribe(dock => {
      expect(dock.id).toBe(1);
      expect(dock.name).toBe('Dock Alpha Updated');
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ Id: 1, Name: 'Dock Alpha Updated', Length: 330, Depth: 14, MaxDraft: 10 });
  });

  it('should delete dock', () => {
    service.delete(3).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(`${baseUrl}/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
