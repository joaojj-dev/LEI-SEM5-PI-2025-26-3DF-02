using Application.DTO;
using Domain.Model.ComplementaryTask;

namespace Application.Mappers
{
    public static class ComplementaryTaskDtoMapper
    {
        public static ComplementaryTaskDTO ToDto(ComplementaryTask domain)
        {
            return new ComplementaryTaskDTO
            {
                Id = domain.Id.Value,
                CategoryId = domain.CategoryId.Value,
                VesselVisitId = domain.VesselVisitId.Value,
                ResponsibleTeam = domain.ResponsibleTeam,
                StartTime = domain.StartTime,
                EndTime = domain.EndTime,
                Status = domain.Status.ToString(),
                IsSuspending = domain.IsSuspending
            };
        }

        public static IEnumerable<ComplementaryTaskDTO> ToDto(IEnumerable<ComplementaryTask> domains)
        {
            return domains.Select(ToDto);
        }
    }
}

