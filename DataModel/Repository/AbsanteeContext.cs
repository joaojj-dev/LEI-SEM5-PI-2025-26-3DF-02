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
	public virtual DbSet<ComplementaryTaskCategoryDataModel> ComplementaryTaskCategories { get; set; } = null!;
	public virtual DbSet<ComplementaryTaskDataModel> ComplementaryTasks { get; set; } = null!;
	public virtual DbSet<PrivacyPolicyDataModel> PrivacyPolicies { get; set; } = null!;
	public virtual DbSet<PolicyAcknowledgementDataModel> PolicyAcknowledgements { get; set; } = null!;
	public virtual DbSet<DataRightsRequestDataModel> DataRightsRequests { get; set; } = null!;
	// Incidents handled by OEM API; keep DbSets removed from .NET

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

		modelBuilder.Entity<PrivacyPolicyDataModel>(entity =>
        {
            entity.ToTable("PrivacyPolicies");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Version).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Content).IsRequired();
            entity.Property(e => e.Summary).HasMaxLength(1000);
            entity.Property(e => e.CreatedBy).HasMaxLength(255);
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.PublishedAt).IsRequired();
            entity.Property(e => e.IsCurrent).IsRequired();
            entity.Property(e => e.IsArchived).IsRequired();
            entity.Property(e => e.PdfFileName).HasMaxLength(255);
            entity.Property(e => e.PdfContentType).HasMaxLength(255);
            entity.Property(e => e.PdfData).HasColumnType("bytea");

            entity.HasIndex(e => e.IsCurrent);
            entity.HasIndex(e => e.IsArchived);
            entity.HasIndex(e => e.Version).IsUnique(false);
        });

        modelBuilder.Entity<PolicyAcknowledgementDataModel>(entity =>
        {
            entity.ToTable("PolicyAcknowledgements");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.PolicyId).IsRequired();
            entity.Property(e => e.UserExternalId).HasMaxLength(255).IsRequired();
            entity.Property(e => e.UserEmail).HasMaxLength(255);
            entity.Property(e => e.AcknowledgedAt).IsRequired();

            entity.HasIndex(e => new { e.PolicyId, e.UserExternalId }).IsUnique();

            entity.HasOne(e => e.Policy)
                .WithMany()
                .HasForeignKey(e => e.PolicyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DataRightsRequestDataModel>(entity =>
        {
            entity.ToTable("DataRightsRequests");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.RequestType).IsRequired();
            entity.Property(e => e.UserExternalId).HasMaxLength(255);
            entity.Property(e => e.ContactEmail).HasMaxLength(255);
            entity.Property(e => e.ContactName).HasMaxLength(255);
            entity.Property(e => e.RequestedFields).HasMaxLength(2000);
            entity.Property(e => e.AdditionalDetails).HasMaxLength(4000);
            entity.Property(e => e.Status).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Channel).HasMaxLength(50).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.AcknowledgedAt);

            entity.HasIndex(e => e.RequestType);
            entity.HasIndex(e => e.UserExternalId);
            entity.HasIndex(e => e.CreatedAt);
        });

    }
    
}
