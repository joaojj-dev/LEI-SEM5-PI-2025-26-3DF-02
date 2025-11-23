namespace Domain.Model;

/// <summary>
/// Represents the authorization roles within the system.
/// These are internal business roles, not the IAM authentication roles.
/// </summary>
public enum UserRole
{
    PortAuthorityOfficer,
    ShippingAgentRepresentative,
    LogisticsOperator,
    Admin,
    Viewer
}
