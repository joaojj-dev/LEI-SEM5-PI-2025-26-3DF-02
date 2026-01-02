using System;

namespace Application.DTO
{
    public class ComplementaryTaskDTO
    {
        public Guid Id { get; set; }
        public int CategoryId { get; set; }
        public int VesselVisitId { get; set; }
        public string ResponsibleTeam { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public string Status { get; set; }
        public bool IsSuspending { get; set; }
    }

    public class CreateComplementaryTaskDTO
    {
        public int CategoryId { get; set; }
        public int VesselVisitId { get; set; }
        public string ResponsibleTeam { get; set; }
        public DateTime StartTime { get; set; }
        public bool IsSuspending { get; set; }
    }

    public class UpdateComplementaryTaskDTO
    {
        public string ResponsibleTeam { get; set; }
        public DateTime StartTime { get; set; }
        public bool IsSuspending { get; set; }
    }
}

