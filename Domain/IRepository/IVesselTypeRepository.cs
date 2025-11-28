using Domain.Model.VesselType;

namespace Domain.IRepository;

public interface IVesselTypeRepository
{
    Task<List<VesselType>> GetVesselTypes();
    Task<VesselType?> GetVesselTypeById(int id);
    Task<List<VesselType>> SearchVesselTypes(string? nameOrDescription);
    Task RegisterVesselType(VesselType vesselType);
    Task<VesselType> AddAsync(VesselType vesselType);
    Task<VesselType?> UpdateAsync(VesselType vesselType);
    Task SaveChangesAsync();
    Task<bool> ExistsByName(string name);
    Task<bool> ExistsByNameExcludingId(int id, string name);
    Task<VesselType?> GetVesselTypeByName(string name);
    Task<bool> DeleteAsync(VesselTypeId id);
}
