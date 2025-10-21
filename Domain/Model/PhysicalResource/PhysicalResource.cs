namespace Domain.Model.PhysicalResource;

using Domain.Model.Qualification;

public class PhysicalResource
{
    public PhysicalResourceId Id { get; set; }
    public ResourceCode Code { get; set; }
    public ResourceDescription Description { get; set; }
    public ResourceKind Kind { get; set; }
    public OperationalCapacity OperationalCapacity { get; set; }
    public AssignedArea? AssignedArea { get; set; }
    public ResourceStatus Status { get; set; }
    public SetupTime? SetupTime { get; set; }
    public List<QualificationId> QualificationRequirements { get; set; }

    protected PhysicalResource() { }

    public PhysicalResource(
        ResourceCode code,
        ResourceDescription description,
        ResourceKind kind,
        OperationalCapacity operationalCapacity,
        AssignedArea? assignedArea = null,
        ResourceStatus? status = null,
        SetupTime? setupTime = null,
        List<QualificationId>? qualificationRequirements = null)
    {
        Code = code ?? throw new ArgumentNullException(nameof(code));
        Description = description ?? throw new ArgumentNullException(nameof(description));
        Kind = kind;
        OperationalCapacity = operationalCapacity ?? throw new ArgumentNullException(nameof(operationalCapacity));
        AssignedArea = assignedArea;
        Status = status ?? ResourceStatus.Active;
        SetupTime = setupTime;
        QualificationRequirements = qualificationRequirements ?? new List<QualificationId>();
    }

    public PhysicalResource(
        PhysicalResourceId id,
        ResourceCode code,
        ResourceDescription description,
        ResourceKind kind,
        OperationalCapacity operationalCapacity,
        AssignedArea? assignedArea = null,
        ResourceStatus? status = null,
        SetupTime? setupTime = null,
        List<QualificationId>? qualificationRequirements = null)
    {
        Id = id;
        Code = code ?? throw new ArgumentNullException(nameof(code));
        Description = description ?? throw new ArgumentNullException(nameof(description));
        Kind = kind;
        OperationalCapacity = operationalCapacity ?? throw new ArgumentNullException(nameof(operationalCapacity));
        AssignedArea = assignedArea;
        Status = status ?? ResourceStatus.Active;
        SetupTime = setupTime;
        QualificationRequirements = qualificationRequirements ?? new List<QualificationId>();
    }

    public void UpdateDetails(
        ResourceDescription description,
        OperationalCapacity operationalCapacity,
        AssignedArea? assignedArea,
        SetupTime? setupTime,
        List<QualificationId>? qualificationRequirements)
    {
        Description = description ?? Description;
        OperationalCapacity = operationalCapacity ?? OperationalCapacity;
        AssignedArea = assignedArea;
        SetupTime = setupTime;
        QualificationRequirements = qualificationRequirements ?? QualificationRequirements;
    }

    public void Deactivate()
    {
        Status = ResourceStatus.Inactive;
    }

    public void Reactivate()
    {
        Status = ResourceStatus.Active;
    }

    public void SetUnderMaintenance()
    {
        Status = ResourceStatus.UnderMaintenance;
    }

    public void AddQualificationRequirement(QualificationId qualificationId)
    {
        if (qualificationId == null)
            throw new ArgumentNullException(nameof(qualificationId));
        
        if (!QualificationRequirements.Contains(qualificationId))
        {
            QualificationRequirements.Add(qualificationId);
        }
    }

    public void RemoveQualificationRequirement(QualificationId qualificationId)
    {
        if (qualificationId == null)
            throw new ArgumentNullException(nameof(qualificationId));
        
        QualificationRequirements.Remove(qualificationId);
    }
}

