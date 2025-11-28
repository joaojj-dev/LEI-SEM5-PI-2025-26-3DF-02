namespace Application.Services.VesselType;

using Domain.Model.VesselType;
using Application.DTO.VesselType;
using Mappers;

using Domain.IRepository;
using Domain.Factory;

public class VesselTypeService : IVesselTypeService
{
    private readonly IVesselTypeRepository _vesselTypeRepository;
    private readonly IVesselTypeFactory _vesselTypeFactory;
    
    public VesselTypeService(IVesselTypeRepository vesselTypeRepository, IVesselTypeFactory vesselTypeFactory)
    {
        _vesselTypeRepository = vesselTypeRepository;
        _vesselTypeFactory = vesselTypeFactory;
    }

    public async Task<IEnumerable<VesselTypeDto>> GetAllVesselTypes()
    {    
        List<VesselType> vesselTypes = await _vesselTypeRepository.GetVesselTypes();
        IEnumerable<VesselTypeDto> vesselTypesDto = VesselTypeMapper.ToDto(vesselTypes);
        return vesselTypesDto;
    }

    public async Task<VesselTypeDto?> GetVesselTypeById(int id)
    {    
        VesselType? vesselType = await _vesselTypeRepository.GetVesselTypeById(id);

        if (vesselType != null)
        {
            VesselTypeDto vesselTypeDto = VesselTypeMapper.ToDto(vesselType);
            return vesselTypeDto;
        }
        return null;
    }

    public async Task<IEnumerable<VesselTypeDto>> SearchVesselTypes(string? nameOrDescription)
    {    
        List<VesselType> vesselTypes = await _vesselTypeRepository.SearchVesselTypes(nameOrDescription);
        IEnumerable<VesselTypeDto> vesselTypesDto = VesselTypeMapper.ToDto(vesselTypes);
        return vesselTypesDto;
    }

    public async Task<VesselTypeDto?> CreateVesselType(CreateVesselTypeDto createVesselTypeDto, List<string> errorMessages)
    {
        // Check if vessel type already exists with same name
        bool exists = await _vesselTypeRepository.ExistsByName(createVesselTypeDto.Name);
        if (exists)
        {
            errorMessages.Add("Vessel type with same name already exists");
            return null;
        }
        
        try
        {
            VesselType vesselType = _vesselTypeFactory.NewVesselType(
                createVesselTypeDto.Name,
                createVesselTypeDto.Description,
                createVesselTypeDto.Capacity,
                createVesselTypeDto.MaxNumberOfRows,
                createVesselTypeDto.MaxNumberOfBays,
                createVesselTypeDto.MaxNumberOfTiers,
                createVesselTypeDto.Size,
                createVesselTypeDto.MinDockLength,
                createVesselTypeDto.MaxSTSNumber,
                createVesselTypeDto.VolumeOfContainers,
                createVesselTypeDto.MaxTEUCapacity);

            var savedDomain = await _vesselTypeRepository.AddAsync(vesselType);
            VesselTypeDto vesselTypeDto = VesselTypeMapper.ToDto(savedDomain);
            return vesselTypeDto;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception)
        {
            errorMessages.Add("An error occurred while creating the vessel type");
            return null;
        }
    }

    public async Task<bool> UpdateVesselType(int id, UpdateVesselTypeDto updateVesselTypeDto, List<string> errorMessages)
    {
        VesselType? vesselType = await _vesselTypeRepository.GetVesselTypeById(id);
        // Check if another vessel type exists with same name
        bool exists = await _vesselTypeRepository.ExistsByNameExcludingId(id, updateVesselTypeDto.Name);
        if (exists)
        {
            errorMessages.Add("Another vessel type with same name already exists");
            return false;
        }


        if (vesselType == null)
        {
            errorMessages.Add("Vessel type not found");
            return false;
        }

        try {
            vesselType.Update(
                VesselTypeName.Create(updateVesselTypeDto.Name),
                VesselTypeDescription.Create(updateVesselTypeDto.Description),
                Capacity.Create(updateVesselTypeDto.Capacity),
                MaxRows.Create(updateVesselTypeDto.MaxNumberOfRows),
                MaxBays.Create(updateVesselTypeDto.MaxNumberOfBays),
                MaxTiers.Create(updateVesselTypeDto.MaxNumberOfTiers),
                Size.Create(updateVesselTypeDto.Size),
                MinDockLength.Create(updateVesselTypeDto.MinDockLength),
                MaxSTSNumber.Create(updateVesselTypeDto.MaxSTSNumber),
                VolumeOfContainers.Create(updateVesselTypeDto.VolumeOfContainers),
                MaxTEUCapacity.Create(updateVesselTypeDto.MaxTEUCapacity));

            var updatedVesselType = await _vesselTypeRepository.UpdateAsync(vesselType);
            return updatedVesselType != null;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception)
        {
            errorMessages.Add("An error occurred while updating the vessel type");
            return false;
        }
    }

    public async Task<bool> DeleteVesselType(int id, List<string> errorMessages)
    {
        // Ensure vessel type exists before attempting delete
        var vesselType = await _vesselTypeRepository.GetVesselTypeById(id);
        if (vesselType == null)
        {
            errorMessages.Add("Vessel type not found");
            return false;
        }

        try
        {
            var deleted = await _vesselTypeRepository.DeleteAsync(VesselTypeId.Create(id));
            if (!deleted)
            {
                errorMessages.Add("Failed to delete vessel type");
            }
            return deleted;
        }
        catch (Exception ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
    }
}
