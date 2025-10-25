using System.Text.Json;
using DataModel.Model;
using DataModel.Repository;
using Domain.Model;
using Domain.Model.Dock;
using Domain.Model.Organization;
using DataModel.Model.Representative;

namespace WebApi.IntegrationTests.Helpers;

public static class Utilities
{
    public static void InitializeDbForTests(AbsanteeContext db)
    {
        try
        {
            System.Diagnostics.Debug.WriteLine("=== Starting DB Initialization ===");
            
            var colaborators = GetSeedingColaboratorsDataModel();
            System.Diagnostics.Debug.WriteLine($"Adding {colaborators.Count} Colaborators");
            db.Colaborators.AddRange(colaborators);
            
            var docks = GetSeedingDocksDataModel();
            System.Diagnostics.Debug.WriteLine($"Adding {docks.Count} Docks");
            db.Docks.AddRange(docks);
            
            var vesselTypes = GetSeedingVesselTypesDataModel();
            System.Diagnostics.Debug.WriteLine($"Adding {vesselTypes.Count} VesselTypes");
            db.VesselTypes.AddRange(vesselTypes);
            
            var vessels = GetSeedingVesselsDataModel();
            System.Diagnostics.Debug.WriteLine($"Adding {vessels.Count} Vessels");
            foreach (var vessel in vessels)
            {
                System.Diagnostics.Debug.WriteLine($"  - Vessel: {vessel.Name}, IMO: {vessel.ImoNumber}, TypeId: {vessel.VesselTypeId}");
            }
            db.Vessels.AddRange(vessels);
            
            var organizations = GetSeedingOrganizationsDataModel();
            System.Diagnostics.Debug.WriteLine($"Adding {organizations.Count} Organizations");
            foreach (var org in organizations)
            {
                System.Diagnostics.Debug.WriteLine($"  - Org: {org.LegalName}, Representatives: {org.Representatives.Count}");
                foreach (var rep in org.Representatives)
                {
                    System.Diagnostics.Debug.WriteLine($"    * Rep ID: {rep.Id}, Name: {rep.Name}");
                }
            }
            db.Organizations.AddRange(organizations);
            
            System.Diagnostics.Debug.WriteLine("Calling SaveChanges...");
            db.SaveChanges();
            System.Diagnostics.Debug.WriteLine("=== DB Initialization Complete ===");
        }
        catch (Exception ex)
        {
            System.Diagnostics.Debug.WriteLine($"=== DB INITIALIZATION ERROR ===");
            System.Diagnostics.Debug.WriteLine($"Exception: {ex.GetType().Name}");
            System.Diagnostics.Debug.WriteLine($"Message: {ex.Message}");
            System.Diagnostics.Debug.WriteLine($"StackTrace: {ex.StackTrace}");
            if (ex.InnerException != null)
            {
                System.Diagnostics.Debug.WriteLine($"InnerException: {ex.InnerException.Message}");
            }
            System.Diagnostics.Debug.WriteLine("=== END ERROR ===");
            throw;
        }
    }

    /*public static void ReinitializeDbForTests(AbsanteeContext db)
    {
        db.VesselVisitNotifications.RemoveRange(db.VesselVisitNotifications);
        db.Organizations.RemoveRange(db.Organizations);
        db.Vessels.RemoveRange(db.Vessels);
        db.VesselTypes.RemoveRange(db.VesselTypes);
        db.Colaborators.RemoveRange(db.Colaborators);
        db.Docks.RemoveRange(db.Docks);
        db.StorageAreas.RemoveRange(db.StorageAreas);
        InitializeDbForTests(db);
    }*/
    
    /*public static void ReinitializeDbForTests(AbsanteeContext db)
    {
        // 1️⃣ Remover primeiro as entidades DEPENDENTES (com FK)
        db.VesselVisitNotifications.RemoveRange(db.VesselVisitNotifications);
        db.StorageAreas.RemoveRange(db.StorageAreas);
        db.Vessels.RemoveRange(db.Vessels);  // ⬅️ Vessels ANTES de VesselTypes
        
        // 2️⃣ Depois as entidades REFERENCIADAS (sem dependentes)
        db.VesselTypes.RemoveRange(db.VesselTypes);
        db.Colaborators.RemoveRange(db.Colaborators);
        db.Docks.RemoveRange(db.Docks);
        db.Organizations.RemoveRange(db.Organizations);
        
        // 3️⃣ Salvar as remoções
        db.SaveChanges();
        
        // 4️⃣ Repovoar
        InitializeDbForTests(db);
    }*/
    
    public static void ReinitializeDbForTests(AbsanteeContext db)
    {
        db.Database.EnsureDeleted();
        db.Database.EnsureCreated();
        InitializeDbForTests(db);
    }
    

    public static List<ColaboratorDataModel> GetSeedingColaboratorsDataModel()
    {
        return new List<ColaboratorDataModel>()
        {
            new ColaboratorDataModel(new Colaborator("Catarina Moreira", "catarinamoreira@email.pt", "street", "4000-000")),
            new ColaboratorDataModel(new Colaborator("a", "a@email.pt", "street", "4000-000")),
            new ColaboratorDataModel(new Colaborator("kasdjflkadjf lkasdfj laksdjf alkdsfjv alkdsfjv asl", "kasdjflkadjf@email.pt", "street", "4000-000"))
        };
    }

    public static List<DockDataModel> GetSeedingDocksDataModel()
    {
        return new List<DockDataModel>()
        {
            new DockDataModel
            {
                Id = 1,
                Name = "Dock 1",
                Location = "Zone A",
                Length = 200.0,
                Depth = 12.0,
                MaxDraft = 10.0,
                AllowedVesselTypeIds = JsonSerializer.Serialize(new List<int> { 1 }),
                CreatedTime = DateTime.UtcNow,
                UpdatedTime = DateTime.UtcNow
            },
            new DockDataModel
            {
                Id = 2,
                Name = "Dock 2",
                Location = "Zone B",
                Length = 250.0,
                Depth = 15.0,
                MaxDraft = 12.0,
                AllowedVesselTypeIds = JsonSerializer.Serialize(new List<int> { 1 }),
                CreatedTime = DateTime.UtcNow,
                UpdatedTime = DateTime.UtcNow
            },
            new DockDataModel
            {
                Id = 3,
                Name = "Dock 3",
                Location = "Zone C",
                Length = 180.0,
                Depth = 10.0,
                MaxDraft = 8.0,
                AllowedVesselTypeIds = JsonSerializer.Serialize(new List<int> { 1 }),
                CreatedTime = DateTime.UtcNow,
                UpdatedTime = DateTime.UtcNow
            }
        };
    }

    public static List<VesselTypeDataModel> GetSeedingVesselTypesDataModel()
    {
        return new List<VesselTypeDataModel>()
        {
            new VesselTypeDataModel
            {
                Id = 1,
                Name = "Container Ship",
                Description = "Test container vessel type",
                Capacity = 50000,
                MaxNumberOfRows = 10,
                MaxNumberOfBays = 20,
                MaxNumberOfTiers = 5,
                Size = 200.0,
                MinDockLength = 150.0,
                MaxSTSNumber = 3,
                VolumeOfContainers = 10000.0,
                MaxTEUCapacity = 5000
            }
        };
    }

    public static List<VesselDataModel> GetSeedingVesselsDataModel()
    {
        return new List<VesselDataModel>()
        {
            new VesselDataModel
            {
                Id = 1,
                Name = "Test Vessel",
                ImoNumber = "9074729",
                VesselTypeId = 1,
                Operator = "Test Operator"
            }
        };
    }

    public static List<OrganizationDataModel> GetSeedingOrganizationsDataModel()
    {
        return new List<OrganizationDataModel>()
        {
            new OrganizationDataModel
            {
                Id = 1,
                LegalName = new LegalName("Test Organization"),
                AlternateName = new AlternateName("Test Org"),
                TaxNumber = new TaxNumber("123456789"),
                IdSao = new IdSAO("SAO123"),
                Representatives = new List<RepresentativeDataModel>
                {
                    new RepresentativeDataModel
                    {
                        Id = 1,
                        Name = "Test Representative",
                        CitizenId = "987654321",
                        Nationality = "Portuguese",
                        Email = "test@representative.com",
                        Phone = "912345679",
                        OrganizationId = 1,
                        IsActive = true
                    }
                },
                Staff = new List<StaffDataModel>()
            }
        };
    }
}