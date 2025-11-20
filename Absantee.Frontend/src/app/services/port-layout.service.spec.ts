import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PortLayoutService } from './port-layout.service';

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
    const mockDocks = [{ id: 1 }];
    service.getDocks().subscribe(data => {
      expect(data).toEqual(mockDocks);
    });

    const req = httpMock.expectOne('http://localhost:5005/api/dock');
    expect(req.request.method).toBe('GET');
    req.flush(mockDocks);
  });

  it('should GET storage areas from backend', () => {
    const mockAreas = [{ id: 1 }];
    service.getStorageAreas().subscribe(data => {
      expect(data).toEqual(mockAreas);
    });

    const req = httpMock.expectOne('http://localhost:5005/api/StorageArea');
    expect(req.request.method).toBe('GET');
    req.flush(mockAreas);
  });
});
