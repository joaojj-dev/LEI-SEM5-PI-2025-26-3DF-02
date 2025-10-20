using QualificationEntity = Domain.Model.Qualification.Qualification;
using Domain.Model.Qualification;

namespace Application.Services.Qualification;

// Interface that defines the contract for Qualification management service
// Implements the business operations needed for the User Story:
// "As a Logistics Operator, I want to register and manage qualifications"
public interface IQualificationService
{
    // Registers a new qualification in the system
    // param code: Unique code of the qualification
    // param name: Descriptive name of the qualification
    // param description: Optional description
    // returns: Created Qualification entity with assigned ID
    Task<QualificationEntity> CreateQualificationAsync(string code, string name, string? description);

    // Updates an existing qualification in the system
    // param code: Code of the qualification to be updated
    // param name: New name of the qualification
    // param description: New description of the qualification
    // returns: Updated Qualification entity
    Task<QualificationEntity> UpdateQualificationAsync(string code, string name, string? description);

    // Gets all registered qualifications in the system
    // returns: List of all qualifications
    Task<IEnumerable<QualificationEntity>> GetAllQualificationsAsync();

    // Gets a specific qualification by its code
    // param code: Code of the qualification to be retrieved
    // returns: Qualification entity or null if not found
    Task<QualificationEntity?> GetQualificationByCodeAsync(string code);

    // Searches and filters qualifications by code or name
    // Implements the requirement: "Qualifications must be searchable and filterable by code or name"
    // param searchTerm: Search term to filter by code or name
    // returns: Filtered list of qualifications
    Task<IEnumerable<QualificationEntity>> SearchQualificationsAsync(string searchTerm);

    // Removes a qualification from the system
    // param code: Code of the qualification to be removed
    // returns: True if successfully removed, false if not found
    Task<bool> DeleteQualificationAsync(string code);
}
