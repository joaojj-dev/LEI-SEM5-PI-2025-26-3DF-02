using Application.DTO.PhysicalResource;
using Application.DTO.Staff;
using Planning.WebApi.Models;

namespace Planning.WebApi.Mappers;

public static class ResourceStaffMapper
{
    public static ResourceDto MapToResourceDto(PhysicalResourceDto src)
    {
        return new ResourceDto
        {
            Id = src.Id.ToString(),
            Name = src.Code,
            Type = src.Kind,
            Location = src.AssignedArea,
            Capacity = (int)src.OperationalCapacityValue,
            IsAvailable = src.Status == "Active",
            Description = src.Description
        };
    }

    public static StaffDto MapToStaffDto(StaffDTO src)
    {
        return new StaffDto
        {
            Id = src.Id.ToString(),
            Name = src.ShortName,
            Email = src.Email,
            PhoneNumber = src.Phone ?? string.Empty,
            Qualifications = src.QualificationNames ?? new List<string>(),
            Department = src.OrganizationId.ToString(),
            IsAvailable = src.Status == "Available"
        };
    }
}