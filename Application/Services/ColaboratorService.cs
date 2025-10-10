namespace Application.Services;

using Domain.Model;
using Domain.IRepository;
using Application.DTO;

public class ColaboratorService {

    private readonly IColaboratorRepository _colaboratorRepository;
    
    public ColaboratorService(IColaboratorRepository colaboratorRepository) {
        _colaboratorRepository = colaboratorRepository;
    }

    public async Task<IEnumerable<ColaboratorDTO>> GetAllWithAddress()
    {    
        IEnumerable<Colaborator> colabs = await _colaboratorRepository.GetColaboratorsAsync();

        IEnumerable<ColaboratorDTO> colabsDto = ColaboratorDTO.ToDTO(colabs);

        return colabsDto;
    }

    public async Task<ColaboratorDTO?> GetByIdWithAddress(long id)
    {    
        Colaborator colaborator = await _colaboratorRepository.GetColaboratorByIdAsync(id);

        if (colaborator != null)
        {
            ColaboratorDTO colabDto = ColaboratorDTO.ToDTO(colaborator);
            return colabDto;
        }
        return null;
    }

    public async Task<ColaboratorDTO?> GetByEmailWithAddress(string strEmail)
    {    
        Colaborator colaborator =  await _colaboratorRepository.GetColaboratorByEmailAsync(strEmail);

        if (colaborator != null)
        {
            ColaboratorDTO colabDto = ColaboratorDTO.ToDTO(colaborator);
            return colabDto;
        }
        return null;
    }

    public async Task<ColaboratorDTO?> Add(ColaboratorDTO colaboratorDto, List<string> errorMessages)
    {
        bool bExists = await _colaboratorRepository.ColaboratorExists(colaboratorDto.Email);
        if(bExists) {
            errorMessages.Add("Already exists");
            return null;
        }

        Colaborator colaborator = ColaboratorDTO.ToDomain(colaboratorDto);

        Colaborator colaboratorSaved = await _colaboratorRepository.Add(colaborator);

        ColaboratorDTO colabDto = ColaboratorDTO.ToDTO(colaboratorSaved);

        return colabDto;
    }

    public async Task<bool> Update(string email, ColaboratorDTO colaboratorDto, List<string> errorMessages)
    {
        Colaborator colaborator = await _colaboratorRepository.GetColaboratorByEmailAsync(email);

        if(colaborator!=null)
        {
            ColaboratorDTO.UpdateToDomain(colaborator, colaboratorDto);

            await _colaboratorRepository.Update(colaborator, errorMessages);

            return true;
        }
        else
        {
            errorMessages.Add("Not found");

            return false;
        }
    }
}