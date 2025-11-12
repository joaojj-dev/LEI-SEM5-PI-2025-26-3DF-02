using Application.DTO.PhysicalResource;
using Application.DTO.Staff;
using Planning.WebApi.Models;

public static class ResourceStaffMapper
{
    public static ResourceDto MapToResourceDto(PhysicalResourceDto src)
    {
        return new ResourceDto
        {
            Id = src.Id.ToString(),
            Name = src.Code,
            Type = src.Kind, // ou ajusta conforme o filtro do algoritmo
            Location = src.AssignedArea,
            Capacity = src.OperationalCapacityValue,
            IsAvailable = src.Status == "Active",
            Description = src.Description
        };
    }

    public static StaffDto MapToStaffDto(StaffDTO src)
    {
        return new StaffDto
        {
            Id = src.Id.ToString(),
            Name = src.Name,
            Email = src.Email,
            PhoneNumber = src.PhoneNumber,
            Qualifications = src.QualificationIds, // ou ajusta conforme necessário
            Department = src.Department,
            IsAvailable = src.Status == "Active"
        };
    }
}