using DataModel.Model;
using Domain.Model.ComplementaryTask;
using Domain.Model.ComplementaryTaskCategory;
using Domain.Model.VesselVisitNotification;

namespace DataModel.Mapper
{
    public static class ComplementaryTaskMapper
    {
        public static ComplementaryTask ToDomain(ComplementaryTaskDataModel dataModel)
        {
            return new ComplementaryTask(
                new ComplementaryTaskId(dataModel.Id),
                new ComplementaryTaskCategoryId(dataModel.CategoryId),
                new VesselVisitNotificationId(dataModel.VesselVisitId),
                dataModel.ResponsibleTeam,
                dataModel.StartTime,
                dataModel.EndTime,
                Enum.Parse<ComplementaryTaskStatus>(dataModel.Status),
                dataModel.IsSuspending
            );
        }

        public static ComplementaryTaskDataModel ToDataModel(ComplementaryTask domain)
        {
            return new ComplementaryTaskDataModel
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
    }
}

