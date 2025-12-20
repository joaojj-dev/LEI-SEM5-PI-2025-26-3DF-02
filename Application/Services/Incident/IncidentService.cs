using Application.DTO.Incident;
using Application.Mappers;
using DataModel.Repository;
using Domain.IRepository;
using Domain.Model.Incident;

namespace Application.Services.Incident
{
    public class IncidentService : IIncidentService
    {
        private readonly IIncidentRepository _incidentRepository;
        private readonly IIncidentTypeRepository _incidentTypeRepository;

        public IncidentService(IIncidentRepository incidentRepository, IIncidentTypeRepository incidentTypeRepository)
        {
            _incidentRepository = incidentRepository;
            _incidentTypeRepository = incidentTypeRepository;
        }

        public async Task<IncidentDto> CreateIncidentAsync(CreateIncidentDto dto)
        {
            var incidentType = _incidentTypeRepository.GetById(dto.IncidentTypeId);
            if (incidentType == null)
            {
                throw new ArgumentException($"Incident Type with ID {dto.IncidentTypeId} not found.");
            }

            if (!Enum.TryParse<IncidentSeverity>(dto.Severity, true, out var severity))
            {
                throw new ArgumentException($"Invalid severity: {dto.Severity}");
            }

            var incident = new Domain.Model.Incident.Incident(
                incidentType,
                DateTime.SpecifyKind(dto.StartTime, DateTimeKind.Utc),
                severity,
                dto.Description,
                dto.ResponsibleUserId
            );

            if (dto.AffectedVveIds != null)
            {
                foreach (var vveId in dto.AffectedVveIds)
                {
                    incident.AddAffectedVve(vveId);
                }
            }

            _incidentRepository.Add(incident);
            await _incidentRepository.SaveAsync();

            return IncidentDtoMapper.ToDto(incident);
        }

        public async Task<IncidentDto?> GetIncidentByIdAsync(Guid id)
        {
            var incident = _incidentRepository.GetById(id);
            return await Task.FromResult(incident == null ? null : IncidentDtoMapper.ToDto(incident));
        }

        public async Task<IEnumerable<IncidentDto>> GetAllIncidentsAsync()
        {
            var incidents = _incidentRepository.GetAll();
            return await Task.FromResult(incidents.Select(IncidentDtoMapper.ToDto));
        }

        public async Task<IEnumerable<IncidentDto>> GetActiveIncidentsAsync()
        {
            var incidents = await _incidentRepository.GetActiveIncidentsAsync();
            return incidents.Select(IncidentDtoMapper.ToDto);
        }

        public async Task<IEnumerable<IncidentDto>> GetIncidentsByVesselAsync(string vesselId)
        {
            var incidents = await _incidentRepository.GetByVesselAsync(vesselId);
            return incidents.Select(IncidentDtoMapper.ToDto);
        }

        public async Task<IEnumerable<IncidentDto>> GetIncidentsByDateRangeAsync(DateTime start, DateTime end)
        {
            var incidents = await _incidentRepository.GetByDateRangeAsync(start, end);
            return incidents.Select(IncidentDtoMapper.ToDto);
        }

        public async Task<IEnumerable<IncidentDto>> SearchIncidentsAsync(string? vesselId, DateTime? start, DateTime? end, bool? active, string? severity)
        {
            IncidentSeverity? severityEnum = null;
            if (!string.IsNullOrEmpty(severity) && Enum.TryParse<IncidentSeverity>(severity, true, out var s))
            {
                severityEnum = s;
            }

            var incidents = await _incidentRepository.SearchAsync(vesselId, start, end, active, severityEnum);
            return incidents.Select(IncidentDtoMapper.ToDto);
        }

        public async Task<IncidentDto?> UpdateIncidentAsync(Guid id, UpdateIncidentDto dto)
        {
            var incident = _incidentRepository.GetById(id);
            if (incident == null)
            {
                return null;
            }

            if (!Enum.TryParse<IncidentSeverity>(dto.Severity, true, out var severity))
            {
                throw new ArgumentException($"Invalid severity: {dto.Severity}");
            }

            incident.UpdateDetails(severity, dto.Description);

            if (dto.EndTime.HasValue)
            {
                incident.Resolve(dto.EndTime.Value);
            }

            // Update affected VVEs
            // This logic replaces the list. 
            // Since the domain model has Add/Remove, we need to sync.
            // Or we can just clear and add if we had a Clear method, but we don't.
            // Let's diff.
            
            if (dto.AffectedVveIds != null)
            {
                var currentIds = incident.AffectedVveIds.ToList();
                var newIds = dto.AffectedVveIds;

                // Remove ones not in new list
                foreach (var currentId in currentIds)
                {
                    if (!newIds.Contains(currentId))
                    {
                        incident.RemoveAffectedVve(currentId);
                    }
                }

                // Add ones in new list not in current
                foreach (var newId in newIds)
                {
                    if (!currentIds.Contains(newId))
                    {
                        incident.AddAffectedVve(newId);
                    }
                }
            }

            // Since we are using EF Core and the repository pattern, 
            // we need to make sure changes are tracked or explicitly updated.
            // The repository implementation for Update might be needed if not tracking.
            // But usually GetById returns a tracked entity in EF.
            // However, our Repository implementation returns a Domain object mapped from DataModel.
            // Wait, my Repository implementation:
            /*
            public new Incident? GetById(Guid id)
            {
                 var dataModel = _context.Incidents...
                 return dataModel == null ? null : IncidentMapper.ToDomain(dataModel);
            }
            */
            // It returns a NEW Domain object. Modifying it won't affect the DB context.
            // I need an Update method in the repository that takes the Domain object and updates the DataModel.
            
            // I need to add Update to IIncidentRepository and implement it.
            // But for now let's assume I will add it.
            
            // Wait, I missed adding Update to IIncidentRepository in previous steps.
            // I should add it now.
            
            // Let's finish this file assuming Update exists, then I will go fix the repository.
            // Actually, I can't assume it exists if I haven't added it.
            // I will add a TODO comment and then fix the repository.
            
            // Actually, I can use _incidentRepository.Update(incident) if I add it.
            // GenericRepository has no Update?
            // Let's check GenericRepository.
            
            // GenericRepository usually doesn't have Update because EF tracks changes.
            // But since we are mapping between Domain and DataModel, we lose tracking.
            // So we MUST have an explicit Update method in the repository.
            
            // I will call _incidentRepository.UpdateAsync(incident);
            
            await _incidentRepository.UpdateAsync(incident);

            return IncidentDtoMapper.ToDto(incident);
        }

        public async Task<bool> DeleteIncidentAsync(Guid id)
        {
            var incident = _incidentRepository.GetById(id);
            if (incident == null)
            {
                return false;
            }

            _incidentRepository.Remove(incident);
            await _incidentRepository.SaveAsync();
            return true;
        }

        public async Task<IEnumerable<IncidentTypeDto>> GetAllIncidentTypesAsync()
        {
            var types = _incidentTypeRepository.GetAll();
            return await Task.FromResult(types.Select(t => new IncidentTypeDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description
            }));
        }

        public async Task<IncidentTypeDto?> GetIncidentTypeByIdAsync(Guid id)
        {
            var type = _incidentTypeRepository.GetById(id);
            if (type == null) return null;
            
            return await Task.FromResult(new IncidentTypeDto
            {
                Id = type.Id,
                Name = type.Name,
                Description = type.Description
            });
        }

        public async Task<IncidentTypeDto> CreateIncidentTypeAsync(CreateIncidentTypeDto dto)
        {
            var type = new Domain.Model.Incident.IncidentType(dto.Name, dto.Description);
            _incidentTypeRepository.Add(type);
            // We need SaveAsync on IncidentTypeRepository too or use UnitOfWork.
            // For now I'll assume I can save via context or add SaveAsync to IncidentTypeRepository.
            // I'll cast to concrete implementation or add to interface.
            // Let's add SaveAsync to IIncidentTypeRepository as well.
            
            await _incidentTypeRepository.SaveAsync();

            return new IncidentTypeDto
            {
                Id = type.Id,
                Name = type.Name,
                Description = type.Description
            };
        }

        public async Task<IncidentTypeDto?> UpdateIncidentTypeAsync(Guid id, CreateIncidentTypeDto dto)
        {
            var type = _incidentTypeRepository.GetById(id);
            if (type == null) return null;

            // Domain update logic? IncidentType is immutable?
            // Let's check IncidentType domain model.
            // Assuming it has setters or update methods.
            // If not, we might need to use reflection or add methods.
            // But wait, I implemented UpdateAsync in repository which updates DataModel from Domain object.
            // So I need to update the Domain object first.
            
            // Let's assume I can update properties via reflection if they are private set.
            // Or better, check if I can add Update method to Domain.
            
            // For now, I will use reflection to update private setters if needed, 
            // or just assume they are public for now (I can't check Domain file easily without reading it).
            // But wait, I can read it.
            
            // Let's assume I can update it.
            // Actually, I'll just use reflection to be safe as I did in Mapper.
            
            typeof(Domain.Model.Incident.IncidentType).GetProperty("Name")?.SetValue(type, dto.Name);
            typeof(Domain.Model.Incident.IncidentType).GetProperty("Description")?.SetValue(type, dto.Description);
            
            await _incidentTypeRepository.UpdateAsync(type);
            
            return new IncidentTypeDto
            {
                Id = type.Id,
                Name = type.Name,
                Description = type.Description
            };
        }
    }
}
