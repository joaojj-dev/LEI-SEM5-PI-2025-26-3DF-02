using DataModel.Model.Representative;
using Domain.Model.Organization;

namespace DataModel.Repository;

using DataModel.Model;
using Domain.Model;
using Microsoft.EntityFrameworkCore;

using Microsoft.Extensions.Configuration;

public class AbsanteeContext : DbContext
{
	protected readonly IConfiguration Configuration;

	public AbsanteeContext() {}
	public AbsanteeContext(DbContextOptions<AbsanteeContext> options)
		: base(options)
	{
		// Database.EnsureCreated(); // Removed - using migrations instead
	}

	public virtual DbSet<ColaboratorDataModel> Colaborators { get; set; } = null!;
	public virtual DbSet<AddressDataModel> Address { get; set; } = null!;
	public virtual DbSet<VesselTypeDataModel> VesselTypes { get; set; } = null!;
	public virtual DbSet<DockDataModel> Docks { get; set; } = null!;
	public virtual DbSet<VesselDataModel> Vessels { get; set; } = null!;
	public virtual DbSet<StorageAreaDataModel> StorageAreas { get; set; } = null!;
	public virtual DbSet<RepresentativeDataModel> Representative { get; set; } = null!;
	public virtual DbSet<OrganizationDataModel> Organizations { get; set; } = null!;
	public virtual DbSet<StaffDataModel> Staff { get; set; } = null!;
	public virtual DbSet<VesselVisitNotificationDataModel> VesselVisitNotifications { get; set; } = null;
	public virtual DbSet<QualificationDataModel> Qualifications { get; set; } = null!;
	public virtual DbSet<PhysicalResourceDataModel> PhysicalResources { get; set; } = null!;
	public virtual DbSet<UserDataModel> Users { get; set; } = null!;
	public virtual DbSet<ActivationTokenDataModel> ActivationTokens { get; set; } = null!;
	public virtual DbSet<IncidentTypeDataModel> IncidentTypes { get; set; } = null!;
	public virtual DbSet<IncidentDataModel> Incidents { get; set; } = null!;
	public virtual DbSet<IncidentAffectedVveDataModel> IncidentAffectedVves { get; set; } = null!;


	protected override void OnModelCreating(ModelBuilder modelBuilder)
	{
		// Configuração para VesselTypeDataModel
		modelBuilder.Entity<VesselTypeDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Description).HasMaxLength(500).IsRequired();
			entity.Property(e => e.Capacity).IsRequired();
			entity.Property(e => e.MaxNumberOfRows).IsRequired();
			entity.Property(e => e.MaxNumberOfBays).IsRequired();
			entity.Property(e => e.MaxNumberOfTiers).IsRequired();
			entity.Property(e => e.Size).IsRequired();
			entity.Property(e => e.MinDockLength).IsRequired();
			entity.Property(e => e.MaxSTSNumber).IsRequired();
			entity.Property(e => e.VolumeOfContainers).IsRequired();
			entity.Property(e => e.MaxTEUCapacity).IsRequired();
		});

		// Configuração para DockDataModel
		modelBuilder.Entity<DockDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
			entity.Property(e => e.Location).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Length).IsRequired();
			entity.Property(e => e.Depth).IsRequired();
			entity.Property(e => e.MaxDraft).IsRequired();
			entity.Property(e => e.AllowedVesselTypeIds).IsRequired();
			entity.Property(e => e.CreatedTime).IsRequired();
			entity.Property(e => e.UpdatedTime).IsRequired();
		});
		// Configuração para QualificationDataModel
		modelBuilder.Entity<QualificationDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Code).HasMaxLength(50).IsRequired();
			entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Description).HasMaxLength(500);
			entity.Property(e => e.CreatedTime).IsRequired();
			entity.Property(e => e.UpdatedTime).IsRequired();
			
			entity.HasIndex(e => e.Code).IsUnique();
		});

		// Configuração para UserDataModel (Authentication & Authorization)
		modelBuilder.Entity<UserDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.ExternalId).HasMaxLength(255).IsRequired();
			entity.Property(e => e.Email).HasMaxLength(255).IsRequired();
			entity.Property(e => e.Name).HasMaxLength(200);
			entity.Property(e => e.Role).HasMaxLength(50).IsRequired();
			entity.Property(e => e.IsActive).IsRequired();
			entity.Property(e => e.CreatedAt).IsRequired();
			entity.Property(e => e.UpdatedAt).IsRequired();
			
			// Unique constraint on ExternalId (Keycloak sub claim)
			entity.HasIndex(e => e.ExternalId).IsUnique();
			// Index on Email for faster lookups
			entity.HasIndex(e => e.Email);
		});

		// Configuração para ActivationTokenDataModel (US 3.2.6)
		modelBuilder.Entity<ActivationTokenDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Token).HasMaxLength(255).IsRequired();
			entity.Property(e => e.UserId).IsRequired();
			entity.Property(e => e.UserExternalId).HasMaxLength(255).IsRequired();
			entity.Property(e => e.ExpiresAt).IsRequired();
			entity.Property(e => e.IsConsumed).IsRequired();
			entity.Property(e => e.ConsumedAt);
			entity.Property(e => e.CreatedAt).IsRequired();

			// Unique constraint on Token
			entity.HasIndex(e => e.Token).IsUnique();
			// Index on UserId for lookups
			entity.HasIndex(e => e.UserId);
		});

		
		// Configuração para OrganizationDataModel - MUST BE BEFORE Representative and Staff
		modelBuilder.Entity<OrganizationDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
        
			// Convert TaxNumber value object to string for database
			entity.Property(e => e.TaxNumber)
				.HasConversion(
					v => v.Num,
					v => new TaxNumber(v))
				.HasColumnName("TaxNumber")
				.IsRequired();
        
			// Add unique constraint on the actual string value
			entity.HasIndex(e => e.TaxNumber)
				.IsUnique();
        
			// Convert LegalName value object
			entity.Property(e => e.LegalName)
				.HasConversion(
					v => v.Value,
					v => new LegalName(v))
				.HasColumnName("LegalName")
				.IsRequired();
        
			// Convert AlternateName value object
			entity.Property(e => e.AlternateName)
				.HasConversion(
					v => v.Value,
					v => new AlternateName(v))
				.HasColumnName("AlternateName")
				.IsRequired();
        
			// Convert IdSAO value object
			entity.Property(e => e.IdSao)
				.HasConversion(
					v => v.Id,
					v => new IdSAO(v))
				.HasColumnName("IdSao")
				.IsRequired();
        
			// Configure relationships
			entity.HasMany(e => e.Representatives)
				.WithOne()
				.HasForeignKey(r => r.OrganizationId);
        
			entity.HasMany(e => e.Staff)
				.WithOne()
				.HasForeignKey(s => s.OrganizationId);
		});
		
		// Configuração para RepresentativeDataModel - AFTER Organization
		modelBuilder.Entity<RepresentativeDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Email).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Phone).HasMaxLength(20).IsRequired();
			entity.Property(e => e.CitizenId).HasMaxLength(50).IsRequired();
			entity.Property(e => e.OrganizationId).IsRequired();

			entity.HasIndex(e => e.Email).IsUnique();
			entity.HasIndex(e => e.Name).IsUnique();
			entity.HasIndex(e => e.CitizenId).IsUnique();
			
			entity.HasOne<OrganizationDataModel>()
				.WithMany(o => o.Representatives)
				.HasForeignKey(r => r.OrganizationId)
				.OnDelete(DeleteBehavior.Restrict);
		});
		
		// Configuração para StaffDataModel - AFTER Organization
		modelBuilder.Entity<StaffDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.MecanographicNumber).HasMaxLength(50).IsRequired();
			entity.Property(e => e.ShortName).HasMaxLength(100).IsRequired();
			entity.Property(e => e.Email).HasMaxLength(200).IsRequired();
			entity.Property(e => e.Phone).HasMaxLength(50).IsRequired();
			entity.Property(e => e.Qualifications).HasMaxLength(1000);
			entity.Property(e => e.Status).IsRequired();
			entity.Property(e => e.OrganizationId).IsRequired();
			
			entity.HasIndex(e => e.MecanographicNumber).IsUnique();
			entity.HasIndex(e => e.Email).IsUnique();
			
			entity.HasOne<OrganizationDataModel>()
				.WithMany(o => o.Staff)
				.HasForeignKey(s => s.OrganizationId)
				.OnDelete(DeleteBehavior.Restrict);
		});

		// Configuração para VesselDataModel
		modelBuilder.Entity<VesselDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);

			entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
			entity.Property(e => e.ImoNumber).HasMaxLength(50).IsRequired();
			entity.Property(e => e.VesselTypeId).IsRequired();
			entity.Property(e => e.Operator).HasMaxLength(200).IsRequired();

			entity.HasIndex(e => e.ImoNumber).IsUnique(false);
			entity.HasIndex(e => e.Name).IsUnique(false);

			entity.HasOne(v => v.VesselType)
				.WithMany()
				.HasForeignKey(v => v.VesselTypeId)
				.OnDelete(DeleteBehavior.Restrict);
		});
		
		// necessário se Domain.Model.Colaborator fosse usado para persistência, e se pretendesse que os atributos/propriedades fossem privadas

		// var property = typeof(Colaborator).GetProperty("Name", BindingFlags.NonPublic | BindingFlags.Instance);
		// if (property != null)
		// 	modelBuilder.Entity<Colaborator>()
		// 		.Property("_strName")
		// 		.HasColumnName("Name");

		// modelBuilder.Entity<Colaborator>()
        // 	.HasKey(c => c.Id);
			
		// modelBuilder.Entity<Colaborator>()
        // 	.HasKey(c => c.Email);

        modelBuilder.Entity<VesselVisitNotificationDataModel>(entity =>
        {
	        entity.ToTable("VesselVisitNotifications");
	        entity.HasKey(e => e.Id);

	        // cria uma coluna TEXT chamada DecisionLogsJson (shadow property)
	        entity.Property<string>("DecisionLogsJson")
		        .HasColumnName("DecisionLogsJson")
		        .HasColumnType("TEXT")
		        .IsRequired(false);

	        // aqui pode mapear outras propriedades da entidade se necessário
        });

		// Configuração para IncidentTypeDataModel
		modelBuilder.Entity<IncidentTypeDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
			entity.Property(e => e.Description).HasMaxLength(500);
		});

		// Configuração para IncidentDataModel
		modelBuilder.Entity<IncidentDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.Severity).HasMaxLength(20).IsRequired();
			entity.Property(e => e.Description).HasMaxLength(1000);
			entity.Property(e => e.ResponsibleUserId).HasMaxLength(255).IsRequired();
			
			entity.HasOne(i => i.IncidentType)
				.WithMany()
				.HasForeignKey(i => i.IncidentTypeId)
				.OnDelete(DeleteBehavior.Restrict);
			
			entity.HasMany(i => i.AffectedVves)
				.WithOne(v => v.Incident)
				.HasForeignKey(v => v.IncidentId)
				.OnDelete(DeleteBehavior.Cascade);
		});

		// Configuração para IncidentAffectedVveDataModel
		modelBuilder.Entity<IncidentAffectedVveDataModel>(entity =>
		{
			entity.HasKey(e => e.Id);
			entity.Property(e => e.VveId).IsRequired();
		});
	}
	
}

