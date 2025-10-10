namespace Application.Services.VesselType;

using Domain.Model.VesselType;
using Application.DTO.VesselType;
using Application.Mappers;

using Microsoft.EntityFrameworkCore;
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
        IEnumerable<VesselTypeDto> vesselTypesDTO = VesselTypeMapper.ToDto(vesselTypes);
        return vesselTypesDTO;
    }

    public async Task<VesselTypeDto?> GetVesselTypeById(int id)
    {    
        VesselType? vesselType = await _vesselTypeRepository.GetVesselTypeById(id);

        if (vesselType != null)
        {
            VesselTypeDto vesselTypeDTO = VesselTypeMapper.ToDto(vesselType);
            return vesselTypeDTO;
        }
        return null;
    }

    public async Task<IEnumerable<VesselTypeDto>> SearchVesselTypes(string? nameOrDescription)
    {    
        List<VesselType> vesselTypes = await _vesselTypeRepository.SearchVesselTypes(nameOrDescription);
        IEnumerable<VesselTypeDto> vesselTypesDTO = VesselTypeMapper.ToDto(vesselTypes);
        return vesselTypesDTO;
    }

    public async Task<VesselTypeDto?> CreateVesselType(CreateVesselTypeDto createVesselTypeDto, List<string> errorMessages)
    {
        
        try
        {
            // Check if vessel type already exists with same name and description
            bool exists = await _vesselTypeRepository.VesselTypeExists(createVesselTypeDto.Name, createVesselTypeDto.Description);
            if (exists)
            {
                errorMessages.Add("Vessel type with same name and description already exists");
                return null;
            }
            
            // Use factory to create vessel type with proper validation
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
            VesselTypeDto vesselTypeDTO = VesselTypeMapper.ToDto(savedDomain);
            return vesselTypeDTO;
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

        if (vesselType == null)
        {
            errorMessages.Add("Vessel type not found");
            return false;
        }

        // Check if another vessel type exists with same name and description (excluding current one)
        bool exists = await _vesselTypeRepository.VesselTypeExists(id, updateVesselTypeDto.Name, updateVesselTypeDto.Description);
        if (exists)
        {
            errorMessages.Add("Another vessel type with same name and description already exists");
            return false;
        }

        try
        {
            // Update vessel type properties using the Update method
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

            await _vesselTypeRepository.SaveChangesAsync();
            return true;
        }
        catch (ArgumentException ex)
        {
            errorMessages.Add(ex.Message);
            return false;
        }
        catch (Exception ex)
        {
            errorMessages.Add("An error occurred while updating the vessel type");
            return false;
        }
    }

    public async Task<bool> VesselTypeExists(string name, string description)
    {
        return await _vesselTypeRepository.VesselTypeExists(name, description);
    }
}