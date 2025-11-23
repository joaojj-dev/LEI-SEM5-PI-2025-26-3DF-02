import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StorageAreaService } from '../admin/storageArea/storage-area.service';
import { StorageArea } from '../admin/storageArea/storage-area.model';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Storage Areas (Priority 2.2.4)
 * Verifies REST interactions and client-side filtering used by SPA forms.
 */
describe('US 3.1.5: StorageAreaService - REST integration', () => {
  let service: StorageAreaService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/StorageArea`;
  const apiArea = {
    Id: 1,
    Name: 'North Yard',
    Type: 'Container',
    Location: 'North',
    MaxCapacity: 1000,
    CurrentOccupancy: 100,
    ServedDocks: [1, 2],
    DistancesToDocks: { '1': 10, '2': 20 },
    ComplementaryInfo: 'Close to gate'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StorageAreaService]
    });

    service = TestBed.inject(StorageAreaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should list storage areas and map DTO fields', () => {
    service.list().subscribe((areas: StorageArea[]) => {
      expect(areas.length).toBe(1);
      expect(areas[0]).toEqual({
        id: 1,
        name: 'North Yard',
        type: 'Container',
        location: 'North',
        maxCapacity: 1000,
        currentOccupancy: 100,
        servedDocks: [1, 2],
        distancesToDocks: { '1': 10, '2': 20 },
        complementaryInfo: 'Close to gate'
      });
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([apiArea]);
  });

  it('should apply client-side filtering on search term', () => {
    const response = [
      apiArea,
      { ...apiArea, Id: 2, Name: 'South Yard', Location: 'South' }
    ];

    service.list('north').subscribe(list => {
      expect(list.length).toBe(1);
      expect(list[0].name).toBe('North Yard');
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('should get a storage area by id', () => {
    service.get(7).subscribe(area => {
      expect(area.id).toBe(7);
      expect(area.name).toBe('North Yard');
    });

    const req = httpMock.expectOne(`${baseUrl}/7`);
    expect(req.request.method).toBe('GET');
    req.flush({ ...apiArea, Id: 7 });
  });

  it('should create storage area', () => {
    const payload = { name: 'Bulk Area', type: 'Bulk', location: 'East' };

    service.create(payload).subscribe(resp => {
      expect(resp).toBeDefined();
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ Id: 3, ...payload });
  });

  it('should update storage area', () => {
    const payload = { name: 'Updated Name' };

    service.update(4, payload).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/4`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({});
  });

  it('should delete storage area', () => {
    service.delete(2).subscribe(resp => expect(resp).toBeDefined());

    const req = httpMock.expectOne(`${baseUrl}/2`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});
