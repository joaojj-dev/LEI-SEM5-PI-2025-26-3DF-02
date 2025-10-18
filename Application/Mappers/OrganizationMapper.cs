using Application.DTO.Organization;
using DomainOrganization = Domain.Model.Organization.Organization;
using Domain.Model.Organization;

namespace Application.Mappers
{
    public static class OrganizationMapper
    {
        public static OrganizationDTO ToDto(DomainOrganization org)
        {
            return new OrganizationDTO(
                org.Id.Value,
                org.LegalName.Value,
                org.AlternateName.Value,
                org.TaxNumber.Num,
                org.IdSao.Id,
                org.Representatives.Select(RepresentativeMapper.ToDTO).ToList(),
                org.Staff?.Select(StaffMapper.ToDTO).ToList() ?? new List<Application.DTO.Staff.StaffDTO>()
            );
        }

        public static DomainOrganization ToDomain(CreateOrganizationDTO dto)
        {
            var org = new DomainOrganization
            {
                Id = new OrganizationId(),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao),
                Representatives = new List<Domain.Model.Representative.Representative>(),
                Staff = new List<Domain.Model.Staff.Staff>()
            };

            if (dto.Representatives != null && dto.Representatives.Any())
            {
                org.Representatives = dto.Representatives.Select(r => RepresentativeMapper.ToDomain(
                    new Application.DTO.Representative.CreateRepresentativeDTO(
                        r.Name, r.CitizenId, r.Nationality, r.Email, r.Phone, r.OrganizationId, r.IsActive
                    )
                )).ToList();
            }

            return org;
        }

        public static DomainOrganization ToDomain(UpdateOrganizationDTO dto, long id)
        {
            var org = new DomainOrganization
            {
                Id = new OrganizationId(id),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao),
                Representatives = new List<Domain.Model.Representative.Representative>(),
                Staff = new List<Domain.Model.Staff.Staff>()
            };

            if (dto.Representatives != null && dto.Representatives.Any())
            {
                org.Representatives = dto.Representatives.Select(r => RepresentativeMapper.ToDomain(
                    new Application.DTO.Representative.UpdateRepresentativeDTO(
                        r.Name, r.CitizenId, r.Nationality, r.Email, r.Phone, r.OrganizationId, r.IsActive
                    ), r.Id
                )).ToList();
            }

            return org;
        }
    }
}
