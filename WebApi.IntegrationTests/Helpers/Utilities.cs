using System.Text.Json;
using DataModel.Model;
using DataModel.Repository;
using Domain.Model;
using Domain.Model.Dock;
using Domain.Model.Organization;
using DataModel.Model.Representative;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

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
    
    public static void ReinitializeDbForTests(AbsanteeContext db)
    {
        // For SQLite in-memory databases used in tests, we need to fully recreate
        // the schema to reset autoincrement sequences. Simply deleting rows leaves
        // the sqlite_sequence table with old values, causing UNIQUE constraint failures.
        
        // Detach all tracked entities to avoid conflicts
        db.ChangeTracker.Clear();
        
        try
        {
            // Delete the database completely (this works for in-memory and file-based SQLite)
            db.Database.EnsureDeleted();
        }
        catch (Exception)
        {
            // If EnsureDeleted fails (rare for in-memory SQLite, but possible for file-based),
            // manually clear all tables and reset sequences
            try
            {
                // Get all table names from the model
                var entityTypes = db.Model.GetEntityTypes()
                    .Select(t => t.GetTableName())
                    .Where(n => !string.IsNullOrEmpty(n))
                    .Distinct()
                    .ToList();

                // Delete data from all tables
                foreach (var table in entityTypes)
                {
                    try
                    {
                        db.Database.ExecuteSqlRaw($"DELETE FROM \"{table}\";");
                    }
                    catch
                    {
                        // Ignore errors for individual tables
                    }
                }
                
                // Reset SQLite autoincrement sequences for all tables
                try
                {
                    db.Database.ExecuteSqlRaw("DELETE FROM sqlite_sequence;");
                }
                catch
                {
                    // Ignore if sqlite_sequence doesn't exist or can't be cleared
                }
            }
            catch
            {
                // If manual cleanup fails, we'll try EnsureCreated anyway
            }
        }

        // Recreate the database schema
        db.Database.EnsureCreated();
        
        // Seed the test data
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
                Name = "Test Vessel",
                ImoNumber = "9074729",
                VesselTypeId = 1,
                Operator = "Test Operator"
            }
        };
    }

    public static List<OrganizationDataModel> GetSeedingOrganizationsDataModel()
    {
        // Generate unique TaxNumber to avoid UNIQUE constraint failures
        // when tests run in parallel or ReinitializeDbForTests is called multiple times
        var uniqueSuffix = DateTime.UtcNow.Ticks % 1000000000; // Last 9 digits of ticks
        var taxNumber = $"{uniqueSuffix:D9}"; // Pad to 9 digits
        
        return new List<OrganizationDataModel>()
        {
            new OrganizationDataModel
            {
                LegalName = new LegalName("Test Organization"),
                AlternateName = new AlternateName("Test Org"),
                TaxNumber = new TaxNumber(taxNumber),
                IdSao = new IdSAO("SAO123"),
                Representatives = new List<RepresentativeDataModel>
                {
                    new RepresentativeDataModel
                    {
                        Name = "Test Representative",
                        CitizenId = "987654321",
                        Nationality = "Portuguese",
                        Email = "test@representative.com",
                        Phone = "912345679",
                        IsActive = true
                    }
                },
                Staff = new List<StaffDataModel>()
            }
        };
    }
}