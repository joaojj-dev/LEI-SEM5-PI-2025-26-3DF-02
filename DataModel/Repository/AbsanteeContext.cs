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
		Database.EnsureCreated();
	}

	public virtual DbSet<ColaboratorDataModel> Colaborators { get; set; } = null!;
	public virtual DbSet<AddressDataModel> Address { get; set; } = null!;
	public virtual DbSet<VesselType> VesselTypes { get; set; } = null!;


	protected override void OnModelCreating(ModelBuilder modelBuilder)
	{
		// Configuração para VesselType Value Objects
		modelBuilder.Entity<VesselType>(entity =>
		{
			entity.Property(e => e.Id)
				.HasConversion(
					v => v.Value,
					v => new VesselTypeId(v));
					
			entity.Property(e => e.Name)
				.HasConversion(
					v => v.Value,
					v => new VesselTypeName(v))
				.HasMaxLength(200);
					
			entity.Property(e => e.Description)
				.HasConversion(
					v => v.Value,
					v => new VesselTypeDescription(v))
				.HasMaxLength(500);
					
			entity.Property(e => e.Capacity)
				.HasConversion(
					v => v.Value,
					v => new Capacity(v));
					
			entity.Property(e => e.MaxNumberOfRows)
				.HasConversion(
					v => v.Value,
					v => new MaxRows(v));
					
			entity.Property(e => e.MaxNumberOfBays)
				.HasConversion(
					v => v.Value,
					v => new MaxBays(v));
					
			entity.Property(e => e.MaxNumberOfTiers)
				.HasConversion(
					v => v.Value,
					v => new MaxTiers(v));
					
			entity.Property(e => e.Size)
				.HasConversion(
					v => v.Value,
					v => new Size(v));
					
			entity.Property(e => e.MinDockLength)
				.HasConversion(
					v => v.Value,
					v => new MinDockLength(v));
					
			entity.Property(e => e.MaxSTSNumber)
				.HasConversion(
					v => v.Value,
					v => new MaxSTSNumber(v));
					
			entity.Property(e => e.VolumeOfContainers)
				.HasConversion(
					v => v.Value,
					v => new VolumeOfContainers(v));
					
			entity.Property(e => e.MaxTEUCapacity)
				.HasConversion(
					v => v.Value,
					v => new MaxTEUCapacity(v));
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