using DataModel.Repository;
using DataModel.Mapper;
using DataModel.Model;
using Domain.IRepository;
using Domain.Model.VesselVisitNotification;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

public class VesselVisitNotificationRepository : IVesselVisitNotificationRepository
{
    private readonly AbsanteeContext _context;
    private readonly IVesselRepository _vesselRepository;
    private readonly IRepresentativeRepository _representativeRepository;
    private readonly IDockRepository _dockRepository;

    public VesselVisitNotificationRepository(
        AbsanteeContext context,
        IVesselRepository vesselRepository,
        IRepresentativeRepository representativeRepository,
        IDockRepository dockRepository)
    {
        _context = context;
        _vesselRepository = vesselRepository;
        _representativeRepository = representativeRepository;
        _dockRepository = dockRepository;
    }

    public async Task Add(VesselVisitNotification notification)
    {
        var dataModel = VesselVisitNotificationMapper.ToDataModel(notification);
        await _context.VesselVisitNotifications.AddAsync(dataModel);
        await _context.SaveChangesAsync();
        notification.Id.SetGeneratedId(dataModel.Id);
    }

    public async Task Update(VesselVisitNotification notification)
    {
        var dataModel = VesselVisitNotificationMapper.ToDataModel(notification);
        
        var existingEntry = _context.ChangeTracker.Entries<VesselVisitNotificationDataModel>()
            .FirstOrDefault(e => e.Entity.Id == dataModel.Id);
    
        if (existingEntry != null)
            existingEntry.State = EntityState.Detached;
    
        _context.VesselVisitNotifications.Update(dataModel);
        await _context.SaveChangesAsync();
    }


    public async Task Delete(VesselVisitNotification notification)
    {
        var dataModel = await _context.VesselVisitNotifications.FindAsync(notification.Id.Value);
        if (dataModel != null)
        {
            _context.VesselVisitNotifications.Remove(dataModel);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<VesselVisitNotification?> GetById(VesselVisitNotificationId id)
    {
        var dataModel = await _context.VesselVisitNotifications.FindAsync(id.Value);
        return dataModel == null ? null : await VesselVisitNotificationMapper.ToDomainAsync(
            dataModel, _vesselRepository, _representativeRepository, _dockRepository);
    }

    public async Task<IEnumerable<VesselVisitNotification>> GetAll()
    {
        var dataModels = await _context.VesselVisitNotifications.ToListAsync();
        var result = new List<VesselVisitNotification>(dataModels.Count);
        foreach (var dm in dataModels)
        {
            // Execute sequentially to avoid concurrent operations on the same DbContext instance
            result.Add(await VesselVisitNotificationMapper.ToDomainAsync(
                dm, _vesselRepository, _representativeRepository, _dockRepository));
        }
        return result;
    }

    public async Task<IEnumerable<VesselVisitNotification>> GetByStatus(NotificationStatus status)
    {
        var dataModels = await _context.VesselVisitNotifications
            .Where(n => n.Status == (int)status)
            .ToListAsync();
        var result = new List<VesselVisitNotification>(dataModels.Count);
        foreach (var dm in dataModels)
        {
            result.Add(await VesselVisitNotificationMapper.ToDomainAsync(
                dm, _vesselRepository, _representativeRepository, _dockRepository));
        }
        return result;
    }

    public async Task<IEnumerable<VesselVisitNotification>> GetByVesselId(int vesselId)
    {
        var dataModels = await _context.VesselVisitNotifications
            .Where(n => n.VesselId == vesselId)
            .ToListAsync();
        var result = new List<VesselVisitNotification>(dataModels.Count);
        foreach (var dm in dataModels)
        {
            result.Add(await VesselVisitNotificationMapper.ToDomainAsync(
                dm, _vesselRepository, _representativeRepository, _dockRepository));
        }
        return result;
    }

    public async Task<IEnumerable<VesselVisitNotification>> GetByRepresentativeId(long representativeId)
    {
        var dataModels = await _context.VesselVisitNotifications
            .Where(n => n.RepresentativeId == representativeId)
            .ToListAsync();
        var result = new List<VesselVisitNotification>(dataModels.Count);
        foreach (var dm in dataModels)
        {
            result.Add(await VesselVisitNotificationMapper.ToDomainAsync(
                dm, _vesselRepository, _representativeRepository, _dockRepository));
        }
        return result;
    }
}
