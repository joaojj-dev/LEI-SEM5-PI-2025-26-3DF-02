namespace DataModel.Repository;

using DataModel.Model;
using Domain.Model;
using Domain.Model.VesselType;
using Microsoft.EntityFrameworkCore;

using Microsoft.Extensions.Configuration;

public class AbsanteeContext : DbContext
{
	protected readonly IConfiguration Configuration;

	//public AbsanteeContext() {}
	public AbsanteeContext(DbContextOptions<AbsanteeContext> options)
		: base(options)
	{
		// Database.EnsureCreated(); // Removed - using migrations instead
	}

	public virtual DbSet<ColaboratorDataModel> Colaborators { get; set; } = null!;
	public virtual DbSet<AddressDataModel> Address { get; set; } = null!;
	public virtual DbSet<VesselTypeDataModel> VesselTypes { get; set; } = null!;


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

	}
}