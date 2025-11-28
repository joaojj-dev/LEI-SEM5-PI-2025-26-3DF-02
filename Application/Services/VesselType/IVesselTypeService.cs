namespace Application.Services.VesselType;

using Application.DTO.VesselType;
using Domain.Model.VesselType;

public interface IVesselTypeService
{
    Task<IEnumerable<VesselTypeDto>> GetAllVesselTypes();
    Task<VesselTypeDto?> GetVesselTypeById(int id);
    Task<IEnumerable<VesselTypeDto>> SearchVesselTypes(string? nameOrDescription);
    Task<VesselTypeDto?> CreateVesselType(CreateVesselTypeDto createVesselTypeDto, List<string> errorMessages);
    Task<bool> UpdateVesselType(int id, UpdateVesselTypeDto updateVesselTypeDto, List<string> errorMessages);
    Task<bool> DeleteVesselType(int id, List<string> errorMessages);
}
