using DataModel.Mapper;
using DataModel.Model;
using Domain.IRepository;
using Domain.Model.ComplementaryTask;
using Domain.Model.VesselVisitNotification;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class ComplementaryTaskRepository : GenericRepository<ComplementaryTask>, IComplementaryTaskRepository
{
    private readonly new AbsanteeContext _context;

    public ComplementaryTaskRepository(AbsanteeContext context) : base(context)
    {
        _context = context;
    }

    public async Task<ComplementaryTask?> GetByIdAsync(ComplementaryTaskId id)
    {
        var dataModel = await _context.ComplementaryTasks
            .Include(t => t.Category)
            .FirstOrDefaultAsync(t => t.Id == id.Value);

        return dataModel == null ? null : ComplementaryTaskMapper.ToDomain(dataModel);
    }

    public async Task<IEnumerable<ComplementaryTask>> GetAllAsync()
    {
        var dataModels = await _context.ComplementaryTasks
            .Include(t => t.Category)
            .ToListAsync();

        return dataModels.Select(ComplementaryTaskMapper.ToDomain);
    }

    public async Task<IEnumerable<ComplementaryTask>> GetByVesselVisitIdAsync(VesselVisitNotificationId vesselVisitId)
    {
        var dataModels = await _context.ComplementaryTasks
            .Include(t => t.Category)
            .Where(t => t.VesselVisitId == vesselVisitId.Value)
            .ToListAsync();

        return dataModels.Select(ComplementaryTaskMapper.ToDomain);
    }

    public new void Add(ComplementaryTask entity)
    {
        var dataModel = ComplementaryTaskMapper.ToDataModel(entity);
        _context.ComplementaryTasks.Add(dataModel);
    }

    public new void Remove(ComplementaryTask entity)
    {
        var dataModel = _context.ComplementaryTasks.Find(entity.Id.Value);
        if (dataModel != null)
        {
            _context.ComplementaryTasks.Remove(dataModel);
        }
    }

    public void Update(ComplementaryTask entity)
    {
        var dataModel = _context.ComplementaryTasks.Find(entity.Id.Value);
        if (dataModel != null)
        {
            var newData = ComplementaryTaskMapper.ToDataModel(entity);
            _context.Entry(dataModel).CurrentValues.SetValues(newData);
        }
    }
}

