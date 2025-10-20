using Application.DTO.Qualification;

namespace Application.Mappers;

// Mapper responsible for converting Qualification entities from domain to application DTOs
// Follows the Mapper pattern to separate Domain and Application layers
public static class QualificationMapper
{
    // Converts a Qualification entity from domain to an application DTO
    // param qualification: Domain Qualification entity with value objects
    // returns: DTO with simple properties for JSON serialization
    public static QualificationDto ToDto(Domain.Model.Qualification.Qualification qualification)
    {
        return new QualificationDto
        {
            // Extracts the primitive value from QualificationId value object
            Id = qualification.Id.Value,
            // Extracts the string value from QualificationCode value object
            Code = qualification.Code.Code,
            // Extracts the string value from QualificationName value object
            Name = qualification.Name.Name,
            // Extracts the string value from QualificationDescription value object
            Description = qualification.Description.Description,
            // Extracts the DateTime value from QualificationCreatedTime value object
            CreatedTime = qualification.CreatedTime.CreatedTime,
            // Extracts the DateTime value from QualificationUpdatedTime value object
            UpdatedTime = qualification.UpdatedTime.UpdatedTime
        };
    }

    // Converts a collection of Qualification entities from domain to a collection of DTOs
    // param qualifications: Collection of domain Qualification entities
    // returns: Collection of corresponding DTOs
    public static IEnumerable<QualificationDto> ToDto(IEnumerable<Domain.Model.Qualification.Qualification> qualifications)
    {
        // Applies ToDto conversion to each element in the collection
        return qualifications.Select(ToDto);
    }
}