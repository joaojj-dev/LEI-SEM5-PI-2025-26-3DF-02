using DataModel.Mapper;
using DataModel.Model;
using Domain.IRepository;
using Domain.Model.Incident;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class IncidentRepository : GenericRepository<Incident>, IIncidentRepository
    {
        private readonly AbsanteeContext _context;

        public IncidentRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }

        // Override Add to handle mapping
        public new void Add(Incident incident)
        {
            var dataModel = IncidentMapper.ToDataModel(incident);
            _context.Incidents.Add(dataModel);
        }
        
        // Override GetById to handle mapping and includes
        public new Incident? GetById(Guid id)
        {
             var dataModel = _context.Incidents
                .Include(i => i.IncidentType)
                .Include(i => i.AffectedVves)
                .FirstOrDefault(i => i.Id == id);
                
             return dataModel == null ? null : IncidentMapper.ToDomain(dataModel);
        }

        public async Task<IEnumerable<Incident>> GetActiveIncidentsAsync()
        {
            var dataModels = await _context.Incidents
                .Include(i => i.IncidentType)
                .Include(i => i.AffectedVves)
                .Where(i => i.EndTime == null)
                .ToListAsync();

            return dataModels.Select(IncidentMapper.ToDomain);
        }

        public async Task<IEnumerable<Incident>> GetByVesselAsync(string vesselId)
        {
            // Try to parse as int (Vessel ID)
            int? vId = null;
            if (int.TryParse(vesselId, out int id))
            {
                vId = id;
            }
            else 
            {
                // Try to find by IMO
                var vessel = await _context.Vessels.FirstOrDefaultAsync(v => v.ImoNumber == vesselId);
                if (vessel != null)
                {
                    vId = vessel.Id;
                }
            }

            if (vId == null)
            {
                return Enumerable.Empty<Incident>();
            }

            // Find VVEs for this vessel
            var vveIds = await _context.VesselVisitNotifications
                .Where(v => v.VesselId == vId)
                .Select(v => v.Id)
                .ToListAsync();

            if (!vveIds.Any())
            {
                return Enumerable.Empty<Incident>();
            }

            // Find Incidents affecting these VVEs
            var incidentIds = await _context.IncidentAffectedVves
                .Where(iav => vveIds.Contains(iav.VveId))
                .Select(iav => iav.IncidentId)
                .Distinct()
                .ToListAsync();

            var dataModels = await _context.Incidents
                .Include(i => i.IncidentType)
                .Include(i => i.AffectedVves)
                .Where(i => incidentIds.Contains(i.Id))
                .ToListAsync();

            return dataModels.Select(IncidentMapper.ToDomain);
        }

        public async Task<IEnumerable<Incident>> GetByDateRangeAsync(DateTime start, DateTime end)
        {
            var dataModels = await _context.Incidents
                .Include(i => i.IncidentType)
                .Include(i => i.AffectedVves)
                .Where(i => i.StartTime >= start && i.StartTime <= end)
                .ToListAsync();

            return dataModels.Select(IncidentMapper.ToDomain);
        }

        public async Task<IEnumerable<Incident>> SearchAsync(string? vesselId, DateTime? start, DateTime? end, bool? active, IncidentSeverity? severity)
        {
            var query = _context.Incidents
                .Include(i => i.IncidentType)
                .Include(i => i.AffectedVves)
                .AsQueryable();

            if (active.HasValue)
            {
                if (active.Value)
                    query = query.Where(i => i.EndTime == null);
                else
                    query = query.Where(i => i.EndTime != null);
            }

            if (start.HasValue)
            {
                query = query.Where(i => i.StartTime >= start.Value);
            }

            if (end.HasValue)
            {
                query = query.Where(i => i.StartTime <= end.Value);
            }

            if (severity.HasValue)
            {
                var severityStr = severity.Value.ToString();
                query = query.Where(i => i.Severity == severityStr);
            }

            if (!string.IsNullOrEmpty(vesselId))
            {
                // This is complex because we need to join with VVEs and Vessels
                // Or we can find the VVE IDs first as we did in GetByVesselAsync
                
                int? vId = null;
                if (int.TryParse(vesselId, out int id))
                {
                    vId = id;
                }
                else 
                {
                    var vessel = await _context.Vessels.FirstOrDefaultAsync(v => v.ImoNumber == vesselId);
                    if (vessel != null)
                    {
                        vId = vessel.Id;
                    }
                }

                if (vId != null)
                {
                    var vveIds = await _context.VesselVisitNotifications
                        .Where(v => v.VesselId == vId)
                        .Select(v => v.Id)
                        .ToListAsync();
                    
                    if (vveIds.Any())
                    {
                        // Filter incidents that have ANY of these VVEs
                        // Since AffectedVves is a collection in IncidentDataModel
                        query = query.Where(i => i.AffectedVves.Any(av => vveIds.Contains(av.VveId)));
                    }
                    else
                    {
                        // Vessel has no VVEs, so no incidents can match
                        return Enumerable.Empty<Incident>();
                    }
                }
                else
                {
                    // Vessel not found
                    return Enumerable.Empty<Incident>();
                }
            }

            var dataModels = await query.ToListAsync();
            return dataModels.Select(IncidentMapper.ToDomain);
        }

        public async Task UpdateAsync(Incident incident)
        {
            var existingDataModel = await _context.Incidents
                .Include(i => i.AffectedVves)
                .FirstOrDefaultAsync(i => i.Id == incident.Id);

            if (existingDataModel == null) return;

            // Update properties
            existingDataModel.Severity = incident.Severity.ToString();
            existingDataModel.Description = incident.Description;
            existingDataModel.EndTime = incident.EndTime;
            
            // Update Affected VVEs
            // Remove existing ones
            _context.IncidentAffectedVves.RemoveRange(existingDataModel.AffectedVves);
            
            // Add new ones
            foreach (var vveId in incident.AffectedVveIds)
            {
                _context.IncidentAffectedVves.Add(new IncidentAffectedVveDataModel
                {
                    IncidentId = incident.Id,
                    VveId = int.Parse(vveId)
                });
            }

            await _context.SaveChangesAsync();
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
