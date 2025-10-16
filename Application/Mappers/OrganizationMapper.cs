using Application.DTO.Organization;
using Domain.Model;

namespace Application.Mappers
{
    public static class OrganizationMapper
    {
        public static OrganizationDTO ToDto(Organization org)
        {
            return new OrganizationDTO(
                org.Id,
                org.LegalName.Value,
                org.AlternateName.Value,
                org.TaxNumber.Num,
                org.IdSao.Id,
                org.Representatives
            );
        }

        public static Organization ToDomain(OrganizationDTO dto)
        {
            return new Organization
            {
                LegalName = new Name(dto.LegalName),
                AlternateName = new Name(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao)
            };
        }
        
        public static Organization ToDomain(CreateOrganizationDTO dto)
        {
            return new Organization
            {
                LegalName = new Name(dto.LegalName),
                AlternateName = new Name(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao)
            };
        }

        public static Organization ToDomain(UpdateOrganizationDTO dto, long id)
        {
            return new Organization
            {
                Id = id,
                LegalName = new Name(dto.LegalName),
                AlternateName = new Name(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao)
            };
        }
    }
}
