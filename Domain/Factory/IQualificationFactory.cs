using Domain.Model.Qualification;

namespace Domain.Factory;

// Interface for Qualification entity creation factory
// Defines the contract for consistent qualification creation in the system
public interface IQualificationFactory
{
    // Creates a new Qualification entity with the specified parameters
    // param code: Unique code of the qualification
    // param name: Descriptive name of the qualification
    // param description: Optional description of the qualification
    // returns: New Qualification entity
    Qualification NewQualification(string code, string name, string description);
}