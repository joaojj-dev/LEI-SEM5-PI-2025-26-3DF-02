using Domain.Model.Qualification;

namespace Domain.IRepository;

// Repository interface for Qualification entity
// Defines data access methods for qualifications
public interface IQualificationRepository
{
    // Gets a qualification by its unique ID
    Task<Qualification?> GetById(QualificationId id);
    
    // Gets a qualification by its unique code
    Task<Qualification?> GetByCode(QualificationCode code);
    
    // Gets all qualifications
    Task<IEnumerable<Qualification>> GetAll();
    
    // Searches qualifications by code or name (supports filtering)
    Task<IEnumerable<Qualification>> SearchByCodeOrName(string searchTerm);
    
    // Adds a new qualification
    Task Add(Qualification qualification);
    
    // Updates an existing qualification
    Task Update(Qualification qualification);
    
    // Deletes a qualification
    Task Delete(Qualification qualification);
}