using DataModel.Model;
using Domain.Model.Vessel;
using DataModel.Mapper;

namespace DataModel.Mapper
{
    public static class VesselMapper
    {
        public static Vessel ToDomain(VesselDataModel dataModel)
        {
            var vessel = new Vessel(
                dataModel.ImoNumber,
                dataModel.Name,
                VesselTypeMapper.ToDomain(dataModel.VesselType!),
                dataModel.Operator
                
            );

            vessel.SetId(dataModel.Id); 
            return vessel;
        }


        public static VesselDataModel ToDataModel(Vessel domain)
        {
            return new VesselDataModel
            {
                ImoNumber = domain.ImoNumber,
                Name = domain.Name,
                VesselTypeId = domain.VesselType.Id!.Value,
                Operator = domain.Operator
            };
        }

    }
}