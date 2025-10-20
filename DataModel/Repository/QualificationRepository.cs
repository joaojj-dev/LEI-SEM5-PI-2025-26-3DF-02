using Domain.Model.Qualification;
using Domain.IRepository;
using DataModel.Mapper;
using Microsoft.EntityFrameworkCore;

namespace DataModel.Repository;

// Repository implementation for Qualification entity using Entity Framework
// Handles mapping between Domain entities and DataModel database models
public class QualificationRepository : GenericRepository<Qualification>, IQualificationRepository
{
    private new readonly AbsanteeContext _context; // Use AbsanteeContext instead of DbContext

    public QualificationRepository(AbsanteeContext context) 
        : base(context)
    {
        _context = context;
    }

    // Gets a qualification by its unique ID
    public async Task<Qualification?> GetById(QualificationId id)
    {
        var qualificationDataModel = await _context.Qualifications
            .FirstOrDefaultAsync(q => q.Id == id.Value);

        return qualificationDataModel != null ? QualificationMapper.ToDomain(qualificationDataModel) : null;
    }

    // Gets a qualification by its unique code
    public async Task<Qualification?> GetByCode(QualificationCode code)
    {
        var qualificationDataModel = await _context.Qualifications
            .FirstOrDefaultAsync(q => q.Code == code.Code);

        return qualificationDataModel != null ? QualificationMapper.ToDomain(qualificationDataModel) : null;
    }

    // Gets all qualifications
    public new async Task<IEnumerable<Qualification>> GetAll()
    {
        var qualificationDataModels = await _context.Qualifications.ToListAsync();
        var qualifications = qualificationDataModels
            .Select(QualificationMapper.ToDomain)
            .ToList();

        return qualifications;
    }

    // Searches qualifications by code or name (supports filtering)
    public async Task<IEnumerable<Qualification>> SearchByCodeOrName(string searchTerm)
    {
        var searchTermUpper = searchTerm.ToUpper();
        
        var qualificationDataModels = await _context.Qualifications
            .Where(q => q.Code.Contains(searchTermUpper) || q.Name.Contains(searchTerm))
            .ToListAsync();

        var qualifications = qualificationDataModels
            .Select(QualificationMapper.ToDomain)
            .ToList();

        return qualifications;
    }

    // Adds a new qualification
    public new async Task Add(Qualification qualification)
    {
        var dataModel = QualificationMapper.ToDataModelForCreate(qualification);
        _context.Qualifications.Add(dataModel);
        await _context.SaveChangesAsync();
    }

    // Updates an existing qualification
    public async Task Update(Qualification qualification)
    {
        var existingDataModel = await _context.Qualifications
            .FirstOrDefaultAsync(q => q.Id == qualification.Id.Value);

        if (existingDataModel != null)
        {
            // Atualiza os campos do modelo existente sem anexar nova instância
            QualificationMapper.UpdateDataModel(existingDataModel, qualification);
            await _context.SaveChangesAsync();
        }
    }

    // Deletes a qualification
    public async Task Delete(Qualification qualification)
    {
        var dataModel = await _context.Qualifications
            .FirstOrDefaultAsync(q => q.Id == qualification.Id.Value);

        if (dataModel != null)
        {
            _context.Qualifications.Remove(dataModel);
            await _context.SaveChangesAsync();
        }
    }
}
