using Application.DTO.Organization;
using Domain.Model.Organization;
using Domain.Model.Representative;
using Domain.Model.Qualification;

namespace Application.Mappers
{
    public static class OrganizationMapper
    {
        public static OrganizationDTO ToDto(Organization org, IEnumerable<Qualification> qualifications)
        {
            return new OrganizationDTO(
                org.Id.Value,
                org.LegalName.Value,
                org.AlternateName.Value,
                org.TaxNumber.Num,
                org.IdSao.Id,
                org.Representatives.Select(RepresentativeMapper.ToDTO).ToList(),
                org.Staff.Select(s => StaffMapper.ToDTO(s, qualifications)).ToList()
            );
        }

        public static Organization ToDomain(OrganizationDTO dto)
        {
            return new Organization
            {
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao)
            };
        }
        
        public static Organization ToDomain(CreateOrganizationDTO dto)
        {
            return new Organization
            {
                Id = new OrganizationId(),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao),
                Representatives = dto.Representatives?.Select(RepresentativeMapper.ToDomain).ToList() ?? new List<Domain.Model.Representative.Representative>(),
                Staff = new List<Domain.Model.Staff.Staff>()
            };
        }

        public static Organization ToDomain(UpdateOrganizationDTO dto, long id)
        {
            return new Organization
            {
                Id = new OrganizationId(id),
                LegalName = new LegalName(dto.LegalName),
                AlternateName = new AlternateName(dto.AlternateName),
                TaxNumber = new TaxNumber(dto.TaxNumber),
                IdSao = new IdSAO(dto.IdSao)
            };
        }
    }
}
