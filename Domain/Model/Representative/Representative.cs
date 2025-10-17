namespace Domain.Model.Representative;

using Domain.Model.Organization;

public class Representative {
    public RepresentativeId Id { get; set; }
    public Name Name { get; set; }
    public CitizenId CitizenId { get; set; }
    public Nationality Nationality { get; set; }
    public Email Email { get; set; }
    public Phone Phone { get; set; }
    public State State { get; set; }

    public OrganizationId OrganizationId { get; set; }
    public Organization Organization { get; set; }

    protected Representative() { }

    public Representative(
        RepresentativeId id,
        Name name,
        CitizenId citizenId,
        Nationality nationality,
        Email email,
        Phone phone,
        OrganizationId organizationId,
        State? state = null)
    {
        Id = id;
        Name = name;
        CitizenId = citizenId;
        Nationality = nationality;
        Email = email;
        Phone = phone;
        OrganizationId = organizationId;
        State = state ?? new State(true);
    }
}