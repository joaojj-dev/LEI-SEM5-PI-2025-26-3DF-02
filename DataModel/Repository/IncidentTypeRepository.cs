using DataModel.Model;
using Domain.IRepository;
using Domain.Model.Incident;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository
{
    public class IncidentTypeRepository : GenericRepository<IncidentType>, IIncidentTypeRepository
    {
        private readonly new AbsanteeContext _context;

        public IncidentTypeRepository(AbsanteeContext context) : base(context)
        {
            _context = context;
        }

        public new void Add(IncidentType entity)
        {
            var dataModel = new IncidentTypeDataModel
            {
                Id = entity.Id,
                Name = entity.Name,
                Description = entity.Description
            };
            _context.IncidentTypes.Add(dataModel);
        }

        public new IncidentType? GetById(Guid id)
        {
            var dataModel = _context.IncidentTypes.Find(id);
            if (dataModel == null) return null;

            var domain = new IncidentType(dataModel.Name, dataModel.Description);
            typeof(IncidentType).GetProperty("Id")?.SetValue(domain, dataModel.Id);
            return domain;
        }

        public new IEnumerable<IncidentType> GetAll()
        {
            return _context.IncidentTypes.Select(t => 
                CreateDomain(t)
            ).ToList();
        }

        public async Task<IncidentType?> GetByNameAsync(string name)
        {
            var dataModel = await _context.IncidentTypes.FirstOrDefaultAsync(t => t.Name == name);
            return dataModel == null ? null : CreateDomain(dataModel);
        }

        public async Task UpdateAsync(IncidentType incidentType)
        {
            var dataModel = await _context.IncidentTypes.FindAsync(incidentType.Id);
            if (dataModel != null)
            {
                dataModel.Name = incidentType.Name;
                dataModel.Description = incidentType.Description;
                await _context.SaveChangesAsync();
            }
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }

        private static IncidentType CreateDomain(IncidentTypeDataModel dataModel)
        {
            var domain = new IncidentType(dataModel.Name, dataModel.Description);
            typeof(IncidentType).GetProperty("Id")?.SetValue(domain, dataModel.Id);
            return domain;
        }
    }
}
