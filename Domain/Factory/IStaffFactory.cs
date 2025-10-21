namespace Domain.Factory;

using Domain.Model.Staff;

public interface IStaffFactory
{
    Staff CreateStaff(
        long id,
        string mecanographicNumber,
        string shortName,
        string email,
        string phone,
        List<int> qualificationIds,
        long organizationId);
}
