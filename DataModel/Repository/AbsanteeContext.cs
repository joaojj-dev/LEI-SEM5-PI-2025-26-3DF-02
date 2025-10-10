using DataModel.Model;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace DataModel.Repository
{
    public class AbsanteeContext : DbContext
    {
        protected readonly IConfiguration Configuration;

        public AbsanteeContext(DbContextOptions<AbsanteeContext> options)
            : base(options)
        {
        }

        // DbSets
        public virtual DbSet<ColaboratorDataModel> Colaborators { get; set; } = null!;
        public virtual DbSet<AddressDataModel> Address { get; set; } = null!;
        public virtual DbSet<VesselTypeDataModel> VesselTypes { get; set; } = null!;
        public virtual DbSet<DockDataModel> Docks { get; set; } = null!;
        public virtual DbSet<VesselDataModel> Vessels { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // 🔹 VESSEL TYPE CONFIG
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

            // 🔹 DOCK CONFIG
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

            // 🔹 VESSEL CONFIG
            modelBuilder.Entity<VesselDataModel>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.ImoNumber).HasMaxLength(50).IsRequired();
                entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
                entity.Property(e => e.Operator).HasMaxLength(150).IsRequired();

                // Relação com VesselType
                entity.HasOne(e => e.VesselType)
                      .WithMany()
                      .HasForeignKey(e => e.VesselTypeId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
