using Domain.Model.Vessel;

namespace Domain.IRepository
{
    public interface IVesselRepository
    {
        Task RegisterVessel(Vessel vessel);
        Task<Vessel?> UpdateVessel(Vessel vessel);
        Task<List<Vessel>> SearchVessels(string? imo, string? name, string? operatorName);
        Task<Vessel?> GetVesselById(int vesselId);
        Task<bool> DeleteVessel(int vesselId);
    }
}
