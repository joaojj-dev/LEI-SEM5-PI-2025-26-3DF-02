﻿namespace Application.Services.PhysicalResource;

using Application.DTO.PhysicalResource;

public interface IPhysicalResourceService
{
    Task<PhysicalResourceDto> RegisterPhysicalResource(CreatePhysicalResourceDto dto);
    Task<PhysicalResourceDto> UpdatePhysicalResource(string code, UpdatePhysicalResourceDto dto);
    PhysicalResourceDto DeactivatePhysicalResource(string code);
    PhysicalResourceDto ReactivatePhysicalResource(string code);
    PhysicalResourceDto SetUnderMaintenance(string code);
    PhysicalResourceDto GetByCode(string code);
    PhysicalResourceDto? GetById(long id);
    IEnumerable<PhysicalResourceDto> Search(string? code, string? description, string? kind, string? status);
    IEnumerable<PhysicalResourceDto> GetAll();
    Task<bool> Delete(long id, List<string> errors);
}

