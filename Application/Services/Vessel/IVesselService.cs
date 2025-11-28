namespace Application.Services;

using Application.DTO.Vessel;

public interface IVesselService
{
    Task<IEnumerable<VesselDto>> GetAllVessels();
    Task<VesselDto?> GetVesselById(int id);
    Task<VesselDto?> CreateVessel(CreateVesselDto createVesselDto, List<string> errorMessages);
    Task<bool> UpdateVessel(int id, UpdateVesselDto updateVesselDto, List<string> errorMessages);
    Task<bool> VesselExists(string name);
    Task<bool> DeleteVessel(int id, List<string> errorMessages);
}
