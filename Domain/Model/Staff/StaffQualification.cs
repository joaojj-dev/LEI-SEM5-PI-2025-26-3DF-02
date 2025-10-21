namespace Domain.Model.Staff;

using Domain.Model.Qualification;

public class StaffQualification
{
    public QualificationId QualificationId { get; private set; }

    public StaffQualification(QualificationId qualificationId)
    {
        QualificationId = qualificationId ?? throw new ArgumentNullException(nameof(qualificationId));
    }

    protected StaffQualification() { }

    public override bool Equals(object? obj)
    {
        return obj is StaffQualification other && QualificationId.Equals(other.QualificationId);
    }

    public override int GetHashCode() => QualificationId.GetHashCode();
}

