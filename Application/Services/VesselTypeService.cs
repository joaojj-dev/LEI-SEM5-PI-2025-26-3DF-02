namespace Application.Services;

using Domain.Model.VesselType;
using Application.DTO.VesselType;
using Application.Mappers;

using Microsoft.EntityFrameworkCore;
using Domain.IRepository;
using Domain.Factory;
using Microsoft.Extensions.Logging;

public class VesselTypeService : IVesselTypeService
{
    private readonly IVesselTypeRepository _vesselTypeRepository;
    private readonly IVesselTypeFactory _vesselTypeFactory;
    private readonly ILogger<VesselTypeService> _logger;
    
    public VesselTypeService(IVesselTypeRepository vesselTypeRepository, IVesselTypeFactory vesselTypeFactory, ILogger<VesselTypeService> logger)
    {
        _vesselTypeRepository = vesselTypeRepository;
        _vesselTypeFactory = vesselTypeFactory;
        _logger = logger;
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
        _logger.LogInformation("=== VesselTypeService.CreateVesselType started ===");
        _logger.LogInformation("Input data: {@CreateVesselTypeDto}", createVesselTypeDto);
        
        try
        {
            // Check if vessel type already exists with same name and description
            _logger.LogInformation("Checking if vessel type exists with name: {Name} and description: {Description}", 
                createVesselTypeDto.Name, createVesselTypeDto.Description);
            
            bool exists = await _vesselTypeRepository.VesselTypeExists(createVesselTypeDto.Name, createVesselTypeDto.Description);
            _logger.LogInformation("Vessel type exists check result: {Exists}", exists);
            
            if (exists)
            {
                _logger.LogWarning("Vessel type already exists with same name and description");
                errorMessages.Add("Vessel type with same name and description already exists");
                return null;
            }

            _logger.LogInformation("Creating vessel type using factory...");
            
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

            _logger.LogInformation("Vessel type created by factory: {@VesselType}", vesselType);
            _logger.LogInformation("Registering vessel type in repository...");

            await _vesselTypeRepository.RegisterVesselType(vesselType);
            _logger.LogInformation("Vessel type registered. Saving changes...");
            
            await _vesselTypeRepository.SaveChangesAsync();
            _logger.LogInformation("Changes saved successfully.");

            _logger.LogInformation("Converting to DTO...");
            VesselTypeDto vesselTypeDTO = VesselTypeMapper.ToDto(vesselType);
            _logger.LogInformation("Conversion to DTO completed: {@VesselTypeDto}", vesselTypeDTO);
            
            return vesselTypeDTO;
        }
        catch (ArgumentException ex)
        {
            _logger.LogError(ex, "ArgumentException occurred during vessel type creation");
            errorMessages.Add(ex.Message);
            return null;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected exception occurred during vessel type creation");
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