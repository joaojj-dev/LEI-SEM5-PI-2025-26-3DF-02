import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OrganizationService } from '../admin/organization/organization.service';
import { environment } from '../../environments/environment';

/**
 * US 3.1.5: SPA Forms and Pages - Shipping Agent Organizations (Priority 6)
 * Tests for REST API integration, filtering and searching
 */
describe('US 3.1.5: OrganizationService - REST API Integration', () => {
  let service: OrganizationService;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/organization`;

  const mockOrganization = {
    id: 1,
    legalName: 'Global Shipping Inc',
    alternateName: 'GSI',
    taxNumber: 'TAX123456789',
    idSao: 'SAO001',
    representatives: [
      {
        id: 1,
        name: 'John Smith',
        citizenId: 'CID123456',
        nationality: 'USA',
        email: 'john.smith@gsi.com',
        phone: '+1234567890',
        organizationId: 1,
        isActive: true
      }
    ],
    staff: [
      {
        id: 10,
        name: 'Admin User',
        email: 'admin@gsi.com',
        role: 'Administrator'
      }
    ],
    createdTime: '2024-01-01T00:00:00Z',
    updatedTime: '2024-01-02T00:00:00Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OrganizationService]
    });

    service = TestBed.inject(OrganizationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Data Fetching from REST API', () => {
    it('should fetch all organizations from REST API', () => {
      const mockOrgs = [mockOrganization];

      service.list().subscribe(data => {
        expect(data).toBeDefined();
        expect(data.length).toBe(1);
        expect(data[0].legalName).toBe('Global Shipping Inc');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockOrgs);
    });

    it('should fetch single organization by ID from REST API', () => {
      const id = 1;
      service.getById(id).subscribe(data => {
        expect(data.id).toBe(id);
        expect(data.legalName).toBe('Global Shipping Inc');
        expect(data.taxNumber).toBe('TAX123456789');
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockOrganization);
    });

    it('should map API response with uppercase properties to lowercase', () => {
      const apiResponse = {
        Id: 2,
        LegalName: 'Test Org',
        AlternateName: 'TO',
        TaxNumber: 'TAX999',
        IdSao: 'SAO999',
        Representatives: [],
        Staff: [],
        CreatedTime: '2024-01-01T00:00:00Z',
        UpdatedTime: '2024-01-01T00:00:00Z'
      };

      service.getById(2).subscribe(data => {
        expect(data.id).toBe(2);
        expect(data.legalName).toBe('Test Org');
        expect(data.alternateName).toBe('TO');
        expect(data.taxNumber).toBe('TAX999');
      });

      const req = httpMock.expectOne(`${apiUrl}/2`);
      req.flush(apiResponse);
    });
  });

  describe('Data Persistence to REST API', () => {
    it('should create organization via REST API', () => {
      const newOrg = {
        legalName: 'New Shipping Co',
        alternateName: 'NSC',
        taxNumber: 'TAX555555',
        idSao: 'SAO555',
        representatives: [
          {
            name: 'Jane Doe',
            citizenId: 'CID999',
            nationality: 'UK',
            email: 'jane@nsc.com',
            phone: '+447777777',
            organizationId: 0,
            isActive: true
          }
        ]
      };

      service.create(newOrg).subscribe(response => {
        expect(response).toBeDefined();
        expect(response.legalName).toBe('New Shipping Co');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.legalName).toBe('New Shipping Co');
      expect(req.request.body.taxNumber).toBe('TAX555555');
      expect(req.request.body.representatives.length).toBe(1);
      req.flush({ id: 99, ...newOrg });
    });

    it('should update organization via REST API', () => {
      const id = 1;
      const updateData = {
        legalName: 'Global Shipping Inc Updated',
        alternateName: 'GSI-U',
        taxNumber: 'TAX123456789',
        idSao: 'SAO001'
      };

      service.update(id, updateData).subscribe(response => {
        expect(response).toBeNull(); // PUT returns void
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}/update`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(null);
    });

    it('should delete organization via REST API', () => {
      const id = 1;

      service.delete(id).subscribe(response => {
        expect(response).toBeNull(); // DELETE returns void
      });

      const req = httpMock.expectOne(`${apiUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should send representatives array when creating organization', () => {
      const orgWithReps = {
        legalName: 'Multi Rep Org',
        alternateName: 'MRO',
        taxNumber: 'TAX777',
        idSao: 'SAO777',
        representatives: [
          { name: 'Rep1', citizenId: 'C1', nationality: 'US', email: 'r1@test.com', phone: '+1111', organizationId: 0, isActive: true },
          { name: 'Rep2', citizenId: 'C2', nationality: 'UK', email: 'r2@test.com', phone: '+2222', organizationId: 0, isActive: true }
        ]
      };

      service.create(orgWithReps).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.representatives.length).toBe(2);
      expect(req.request.body.representatives[0].name).toBe('Rep1');
      expect(req.request.body.representatives[1].name).toBe('Rep2');
      req.flush({ id: 100, ...orgWithReps });
    });
  });

  describe('Field Validation Support', () => {
    it('should persist organization with all required fields', () => {
      const completeOrg = {
        legalName: 'Complete Organization',
        alternateName: 'CO',
        taxNumber: 'TAX888888888',
        idSao: 'SAO888',
        representatives: []
      };

      service.create(completeOrg).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.legalName).toBe('Complete Organization');
      expect(req.request.body.alternateName).toBe('CO');
      expect(req.request.body.taxNumber).toBe('TAX888888888');
      expect(req.request.body.idSao).toBe('SAO888');
      req.flush(completeOrg);
    });

    it('should handle organization with no representatives', () => {
      const orgNoReps = {
        legalName: 'No Reps Org',
        alternateName: 'NRO',
        taxNumber: 'TAX111',
        idSao: 'SAO111',
        representatives: []
      };

      service.create(orgNoReps).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.representatives.length).toBe(0);
      req.flush(orgNoReps);
    });

    it('should handle organization with undefined representatives', () => {
      const orgUndefinedReps = {
        legalName: 'Undefined Reps',
        alternateName: 'UR',
        taxNumber: 'TAX222',
        idSao: 'SAO222'
      };

      service.create(orgUndefinedReps).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.representatives).toEqual([]);
      req.flush(orgUndefinedReps);
    });

    it('should set default values for representative fields', () => {
      const orgWithPartialRep = {
        legalName: 'Partial Rep Org',
        alternateName: 'PRO',
        taxNumber: 'TAX333',
        idSao: 'SAO333',
        representatives: [
          { name: 'Rep', citizenId: 'C1', nationality: 'US', email: 'r@test.com', phone: '+1111' }
        ]
      };

      service.create(orgWithPartialRep as any).subscribe();
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.body.representatives[0].organizationId).toBe(0);
      expect(req.request.body.representatives[0].isActive).toBe(true);
      req.flush(orgWithPartialRep);
    });
  });

  describe('Representative Management', () => {
    it('should fetch organization with multiple representatives', () => {
      const orgMultiReps = {
        ...mockOrganization,
        representatives: [
          { id: 1, name: 'Rep1', citizenId: 'C1', nationality: 'US', email: 'r1@test.com', phone: '+1111', organizationId: 1, isActive: true },
          { id: 2, name: 'Rep2', citizenId: 'C2', nationality: 'UK', email: 'r2@test.com', phone: '+2222', organizationId: 1, isActive: true },
          { id: 3, name: 'Rep3', citizenId: 'C3', nationality: 'CA', email: 'r3@test.com', phone: '+3333', organizationId: 1, isActive: false }
        ]
      };

      service.getById(1).subscribe(data => {
        const reps = data.representatives ?? [];
        expect(reps.length).toBe(3);
        expect(reps[0].name).toBe('Rep1');
        expect(reps[2].isActive).toBeFalse();
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush(orgMultiReps);
    });

    it('should map representative properties correctly', () => {
      const apiResponse = {
        Id: 5,
        LegalName: 'Test',
        AlternateName: 'T',
        TaxNumber: 'TAX',
        IdSao: 'SAO',
        Representatives: [
          {
            Id: 99,
            Name: 'Test Rep',
            CitizenId: 'CID',
            Nationality: 'PT',
            Email: 'test@test.com',
            Phone: '+351999',
            OrganizationId: 5,
            IsActive: false
          }
        ],
        Staff: []
      };

      service.getById(5).subscribe(data => {
        const reps = data.representatives ?? [];
        expect(reps[0].id).toBe(99);
        expect(reps[0].name).toBe('Test Rep');
        expect(reps[0].citizenId).toBe('CID');
        expect(reps[0].isActive).toBeFalse();
      });

      const req = httpMock.expectOne(`${apiUrl}/5`);
      req.flush(apiResponse);
    });
  });

  describe('Staff Management', () => {
    it('should fetch organization with staff members', () => {
      const orgWithStaff = {
        ...mockOrganization,
        staff: [
          { id: 10, name: 'Admin1', email: 'admin1@test.com', role: 'Admin' },
          { id: 11, name: 'Manager1', email: 'manager1@test.com', role: 'Manager' }
        ]
      };

      service.getById(1).subscribe(data => {
        const staff = data.staff ?? [];
        expect(staff.length).toBe(2);
        expect(staff[0].name).toBe('Admin1');
        expect(staff[1].role).toBe('Manager');
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush(orgWithStaff);
    });

    it('should map staff properties correctly', () => {
      const apiResponse = {
        Id: 6,
        LegalName: 'Test',
        AlternateName: 'T',
        TaxNumber: 'TAX',
        IdSao: 'SAO',
        Representatives: [],
        Staff: [
          { Id: 50, Name: 'Staff Member', Email: 'staff@test.com', Role: 'Operator' }
        ]
      };

      service.getById(6).subscribe(data => {
        const staff = data.staff ?? [];
        expect(staff[0].id).toBe(50);
        expect(staff[0].name).toBe('Staff Member');
        expect(staff[0].email).toBe('staff@test.com');
        expect(staff[0].role).toBe('Operator');
      });

      const req = httpMock.expectOne(`${apiUrl}/6`);
      req.flush(apiResponse);
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error when organization not found', () => {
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
      const invalidData = { legalName: '', taxNumber: '' };
      service.create(invalidData).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush(
        { error: 'Validation failed', details: ['Legal name is required', 'Tax number is required'] },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should handle duplicate tax number error', () => {
      const duplicate = { taxNumber: 'TAX123456789' };
      service.create(duplicate as any).subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(409);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush({ error: 'Organization with this tax number already exists' }, { status: 409, statusText: 'Conflict' });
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

  describe('Timestamps', () => {
    it('should preserve createdTime and updatedTime', () => {
      service.getById(1).subscribe(data => {
        expect(data.createdTime).toBe('2024-01-01T00:00:00Z');
        expect(data.updatedTime).toBe('2024-01-02T00:00:00Z');
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush(mockOrganization);
    });

    it('should map timestamp properties from API response', () => {
      const apiResponse = {
        Id: 7,
        LegalName: 'Test',
        AlternateName: 'T',
        TaxNumber: 'TAX',
        IdSao: 'SAO',
        Representatives: [],
        Staff: [],
        CreatedTime: '2025-01-01T10:00:00Z',
        UpdatedTime: '2025-01-02T15:30:00Z'
      };

      service.getById(7).subscribe(data => {
        expect(data.createdTime).toBe('2025-01-01T10:00:00Z');
        expect(data.updatedTime).toBe('2025-01-02T15:30:00Z');
      });

      const req = httpMock.expectOne(`${apiUrl}/7`);
      req.flush(apiResponse);
    });
  });

  describe('Empty Collections', () => {
    it('should handle empty representatives array', () => {
      const orgNoReps = { ...mockOrganization, representatives: [] };
      service.getById(1).subscribe(data => {
        expect(data.representatives).toEqual([]);
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush(orgNoReps);
    });

    it('should handle empty staff array', () => {
      const orgNoStaff = { ...mockOrganization, staff: [] };
      service.getById(1).subscribe(data => {
        expect(data.staff).toEqual([]);
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      req.flush(orgNoStaff);
    });

    it('should handle missing representatives and staff in API response', () => {
      const apiResponse = {
        Id: 8,
        LegalName: 'Minimal Org',
        AlternateName: 'MO',
        TaxNumber: 'TAX999',
        IdSao: 'SAO999'
      };

      service.getById(8).subscribe(data => {
        expect(data.representatives).toEqual([]);
        expect(data.staff).toEqual([]);
      });

      const req = httpMock.expectOne(`${apiUrl}/8`);
      req.flush(apiResponse);
    });
  });

  describe('Update Operation', () => {
    it('should only send core fields in update request', () => {
      const updateData = {
        legalName: 'Updated Name',
        alternateName: 'UN',
        taxNumber: 'TAX-UPDATED',
        idSao: 'SAO-UPDATED',
        representatives: [{ name: 'Should not be sent' }] as any
      };

      service.update(1, updateData).subscribe();
      const req = httpMock.expectOne(`${apiUrl}/1/update`);
      expect(req.request.body).toEqual({
        legalName: 'Updated Name',
        alternateName: 'UN',
        taxNumber: 'TAX-UPDATED',
        idSao: 'SAO-UPDATED'
      });
      expect(req.request.body.representatives).toBeUndefined();
      req.flush(null);
    });
  });
});

