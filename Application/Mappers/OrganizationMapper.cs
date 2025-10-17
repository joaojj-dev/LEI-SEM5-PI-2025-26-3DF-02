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
                org.Representatives.Select(RepresentativeMapper.ToDTO).ToList()
            );
        }

        public static DomainOrganization ToDomain(CreateOrganizationDTO dto)
        {
            return new DomainOrganization
            {
                Id = new OrganizationId(),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao),
                Representatives = dto.Representatives.Select(r => RepresentativeMapper.ToDomain(
                    new Application.DTO.Representative.CreateRepresentativeDTO(
                        r.Name, r.CitizenId, r.Nationality, r.Email, r.Phone, r.IsActive
                    )
                )).ToList()
            };
        }

        public static DomainOrganization ToDomain(UpdateOrganizationDTO dto, long id)
        {
            return new DomainOrganization
            {
                Id = new OrganizationId(id),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao),
                Representatives = dto.Representatives.Select(r => RepresentativeMapper.ToDomain(
                    new Application.DTO.Representative.UpdateRepresentativeDTO(
                        r.Name, r.CitizenId, r.Nationality, r.Email, r.Phone, r.IsActive
                    ), r.Id
                )).ToList()
            };
        }
    }
}
