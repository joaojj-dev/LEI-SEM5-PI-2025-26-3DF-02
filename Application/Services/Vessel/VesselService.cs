using Application.DTO.Vessel;
using Application.Mappers;
using Domain.IRepository;
using Domain.Factory;
using Domain.Model.Vessel;
using Domain.Model.VesselType;

namespace Application.Services
{
    public class VesselService : IVesselService
    {
        private readonly IVesselRepository _vesselRepository;
        private readonly IVesselFactory _vesselFactory;
        private readonly IVesselTypeRepository _vesselTypeRepository;

        public VesselService(
            IVesselRepository vesselRepository,
            IVesselFactory vesselFactory,
            IVesselTypeRepository vesselTypeRepository)
        {
            _vesselRepository = vesselRepository;
            _vesselFactory = vesselFactory;
            _vesselTypeRepository = vesselTypeRepository;
        }

        public async Task<IEnumerable<VesselDto>> GetAllVessels()
        {
            var vessels = await _vesselRepository.SearchVessels(null, null, null);
            return VesselMapper.ToDto(vessels);
        }

        public async Task<VesselDto?> GetVesselById(int id)
        {
            var vessels = await _vesselRepository.SearchVessels(null, null, null);
            var vessel = vessels.FirstOrDefault(v => v.Id == id);
            return vessel != null ? VesselMapper.ToDto(vessel) : null;
        }

        public async Task<VesselDto?> CreateVessel(CreateVesselDto dto, List<string> errorMessages)
        {
            if (await VesselExists(dto.Name))
            {
                errorMessages.Add("Vessel já existe");
                return null;
            }

            var vesselTypes = await _vesselTypeRepository.GetVesselTypes();
            var vesselType = vesselTypes.FirstOrDefault(vt => vt.Name == dto.Type);

            if (vesselType == null)
            {
                errorMessages.Add($"VesselType '{dto.Type}' não encontrado.");
                return null;
            }

            var vessel = _vesselFactory.NewVessel(dto.ImoNumber, dto.Name, vesselType, dto.Operator);

            await _vesselRepository.RegisterVessel(vessel);
            return VesselMapper.ToDto(vessel);
        }



        public async Task<bool> UpdateVessel(int id, UpdateVesselDto dto, List<string> errorMessages)
        {
            var vessels = await _vesselRepository.SearchVessels(null, null, null);
            var vessel = vessels.FirstOrDefault(v => v.Id == id);

            if (vessel == null)
            {
                errorMessages.Add("Vessel não encontrado.");
                return false;
            }

            var vesselTypes = await _vesselTypeRepository.GetVesselTypes();
            var vesselType = vesselTypes.FirstOrDefault(vt => vt.Name == dto.Type);
            if (vesselType == null)
            {
                errorMessages.Add($"VesselType '{dto.Type}' não encontrado.");
                return false;
            }

            vessel.UpdateName(dto.Name);
            vessel.UpdateOperator(dto.Operator);
            vessel.UpdateVesselType(vesselType);


            await _vesselRepository.UpdateVessel(vessel);

            return true;
        }

        public async Task<bool> VesselExists(string name)
        {
            var vessels = await _vesselRepository.SearchVessels(null, name, null);
            return vessels.Any();
        }

        public async Task<bool> DeleteVessel(int id, List<string> errorMessages)
        {
            var vessel = await _vesselRepository.GetVesselById(id);
            if (vessel == null)
            {
                errorMessages.Add("Vessel n�o encontrado.");
                return false;
            }

            var deleted = await _vesselRepository.DeleteVessel(id);
            if (!deleted)
            {
                errorMessages.Add("Falha ao apagar o vessel.");
            }

            return deleted;
        }
    }
}
