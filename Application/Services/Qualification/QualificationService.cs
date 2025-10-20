using QualificationEntity = Domain.Model.Qualification.Qualification;
using Domain.Factory;
using Domain.IRepository;
using Domain.Model.Qualification;

namespace Application.Services.Qualification;

// Service implementation for managing Qualifications
public class QualificationService : IQualificationService
{
    private readonly IQualificationRepository _qualificationRepository;
    private readonly IQualificationFactory _qualificationFactory;

    public QualificationService(IQualificationRepository qualificationRepository, IQualificationFactory qualificationFactory)
    {
        _qualificationRepository = qualificationRepository;
        _qualificationFactory = qualificationFactory;
    }

    public async Task<QualificationEntity> CreateQualificationAsync(string code, string name, string? description)
    {
        // Check if qualification with the same code already exists
        var existing = await _qualificationRepository.GetByCode(new QualificationCode(code));
        if (existing != null)
            throw new ArgumentException($"Qualification with code '{code}' already exists.");

        var qualification = _qualificationFactory.NewQualification(code, name, description);
        await _qualificationRepository.Add(qualification);

        // Retrieve from DB to ensure ID and other fields are populated
        var created = await _qualificationRepository.GetByCode(new QualificationCode(code));
        return (QualificationEntity?)(object?)created ?? (QualificationEntity)(object?)qualification; // fallback cast to satisfy return type
    }

    public async Task<QualificationEntity> UpdateQualificationAsync(string code, string name, string? description)
    {
        var qualification = await _qualificationRepository.GetByCode(new QualificationCode(code));
        if (qualification == null)
            throw new ArgumentException($"Qualification with code '{code}' not found.");

        qualification.UpdateName(new QualificationName(name));
        qualification.UpdateDescription(new QualificationDescription(description ?? string.Empty));

        await _qualificationRepository.Update(qualification);

        // Return latest from DB
        var updated = await _qualificationRepository.GetByCode(new QualificationCode(code));
        return (QualificationEntity?)(object?)updated ?? (QualificationEntity)(object?)qualification;
    }

    public async Task<IEnumerable<QualificationEntity>> GetAllQualificationsAsync()
    {
        var all = await _qualificationRepository.GetAll();
        return all.Cast<QualificationEntity>();
    }

    public async Task<QualificationEntity?> GetQualificationByCodeAsync(string code)
    {
        var q = await _qualificationRepository.GetByCode(new QualificationCode(code));
        return (QualificationEntity?)(object?)q;
    }

    public async Task<IEnumerable<QualificationEntity>> SearchQualificationsAsync(string searchTerm)
    {
        var res = await _qualificationRepository.SearchByCodeOrName(searchTerm);
        return res.Cast<QualificationEntity>();
    }

    public async Task<bool> DeleteQualificationAsync(string code)
    {
        var qualification = await _qualificationRepository.GetByCode(new QualificationCode(code));
        if (qualification == null)
            return false;

        await _qualificationRepository.Delete(qualification);
        return true;
    }
}