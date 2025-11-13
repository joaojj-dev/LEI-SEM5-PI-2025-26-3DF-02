using DataModel.Model;
using DataModel.Mapper;
using Domain.Model.VesselType;
using Domain.IRepository;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class VesselTypeRepository : GenericRepository<VesselType>, IVesselTypeRepository
    {
        private readonly new AbsanteeContext _context;

        public VesselTypeRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }

        public async Task<List<VesselType>> GetVesselTypes()
        {
            var vesselTypeDataModels = await _context.VesselTypes.ToListAsync();
            return vesselTypeDataModels.Select(VesselTypeMapper.ToDomain).ToList();
        }

        public async Task<VesselType?> GetVesselTypeById(int id)
        {
            var vesselTypeDataModel = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Id == id);

            return vesselTypeDataModel != null ? VesselTypeMapper.ToDomain(vesselTypeDataModel) : null;
        }

        public async Task<List<VesselType>> SearchVesselTypes(string? nameOrDescription)
        {
            if (string.IsNullOrEmpty(nameOrDescription))
                return await GetVesselTypes();

            var searchTerm = nameOrDescription.ToLower();
            var vesselTypeDataModels = await _context.VesselTypes
                .Where(vt => vt.Name.ToLower().Contains(searchTerm) ||
                            vt.Description.ToLower().Contains(searchTerm))
                .ToListAsync();

            return vesselTypeDataModels.Select(VesselTypeMapper.ToDomain).ToList();
        }

        public Task RegisterVesselType(VesselType vesselType)
        {
            var vesselTypeDataModel = VesselTypeMapper.ToDataModel(vesselType);
            _context.VesselTypes.Add(vesselTypeDataModel);
            return Task.CompletedTask;
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByName(string name)
        {
            return await _context.VesselTypes
                .AnyAsync(vt => vt.Name == name);
        }

        public async Task<bool> ExistsByNameExcludingId(int id, string name)
        {
            return await _context.VesselTypes
                .AnyAsync(vt => vt.Id != id && vt.Name == name);
        }

        // Métodos adicionais que podem ser úteis
        public async Task<VesselType?> GetByIdAsync(VesselTypeId id)
        {
            var vesselTypeDataModel = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Id == id.Value);

            return vesselTypeDataModel != null ? VesselTypeMapper.ToDomain(vesselTypeDataModel) : null;
        }

        public async Task<VesselType?> GetByNameAsync(VesselTypeName name)
        {
            var vesselTypeDataModel = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Name == name.Value);

            return vesselTypeDataModel != null ? VesselTypeMapper.ToDomain(vesselTypeDataModel) : null;
        }

        public async Task<VesselType> AddAsync(VesselType vesselType)
        {
            var vesselTypeDataModel = VesselTypeMapper.ToDataModel(vesselType);
            _context.VesselTypes.Add(vesselTypeDataModel);
            await _context.SaveChangesAsync();
            return VesselTypeMapper.ToDomain(vesselTypeDataModel);
        }

        public async Task<VesselType?> UpdateAsync(VesselType vesselType)
        {
            var existingVesselType = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Id == vesselType.Id.Value);

            if (existingVesselType == null)
                return null;

            // Update properties
            existingVesselType.Name = vesselType.Name.Value;
            existingVesselType.Description = vesselType.Description.Value;
            existingVesselType.Capacity = vesselType.Capacity.Value;
            existingVesselType.MaxNumberOfRows = vesselType.MaxNumberOfRows.Value;
            existingVesselType.MaxNumberOfBays = vesselType.MaxNumberOfBays.Value;
            existingVesselType.MaxNumberOfTiers = vesselType.MaxNumberOfTiers.Value;
            existingVesselType.Size = vesselType.Size.Value;
            existingVesselType.MinDockLength = vesselType.MinDockLength.Value;
            existingVesselType.MaxSTSNumber = vesselType.MaxSTSNumber.Value;
            existingVesselType.VolumeOfContainers = vesselType.VolumeOfContainers.Value;
            existingVesselType.MaxTEUCapacity = vesselType.MaxTEUCapacity.Value;

            await _context.SaveChangesAsync();
            return VesselTypeMapper.ToDomain(existingVesselType);
        }

        public async Task<bool> DeleteAsync(VesselTypeId id)
        {
            var vesselType = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Id == id.Value);

            if (vesselType == null)
                return false;

            _context.VesselTypes.Remove(vesselType);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<VesselType?> GetVesselTypeByName(string name)
        {
            var vesselTypeDataModel = await _context.VesselTypes
                .FirstOrDefaultAsync(vt => vt.Name == name);

            return vesselTypeDataModel != null ? VesselTypeMapper.ToDomain(vesselTypeDataModel) : null;
        }
    }
}