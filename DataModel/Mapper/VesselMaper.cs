using DataModel.Model;
using Domain.Model.Vessel;
using DataModel.Mapper;

namespace DataModel.Mapper
{
    public static class VesselMapper
    {
        public static Vessel ToDomain(VesselDataModel dataModel)
        {
            return new Vessel(
                dataModel.ImoNumber,
                dataModel.Name,
                VesselTypeMapper.ToDomain(dataModel.VesselType!),
                dataModel.Operator
            );
        }

        public static VesselDataModel ToDataModel(Vessel domain)
        {
            return new VesselDataModel
            {
                Id = domain.Id,
                ImoNumber = domain.ImoNumber,
                Name = domain.Name,
                VesselTypeId = domain.VesselType.Id!.Value,
                Operator = domain.Operator
            };
        }
    }
}