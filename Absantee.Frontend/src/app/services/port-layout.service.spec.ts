import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PortLayoutService } from './port-layout.service';
import { environment } from '../../environments/environment';

describe('PortLayoutService (US 3.3.2)', () => {
  let service: PortLayoutService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PortLayoutService]
    });

    service = TestBed.inject(PortLayoutService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should GET docks from backend', () => {
    const mockDocks: any[] = [{ id: 1, name: 'Dock 1' }];
    service.getDocks().subscribe(data => {
      expect(data).toEqual(mockDocks);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/dock`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDocks);
  });

  it('should GET storage areas from backend', () => {
    const mockAreas: any[] = [{ id: 1, name: 'Area 1' }];
    service.getStorageAreas().subscribe(data => {
      expect(data).toEqual(mockAreas);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/StorageArea`);
    expect(req.request.method).toBe('GET');
    req.flush(mockAreas);
  });
});
