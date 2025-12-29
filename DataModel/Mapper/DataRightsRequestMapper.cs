using DataModel.Model;
using Domain.Model;

namespace DataModel.Mapper;

public static class DataRightsRequestMapper
{
    public static DataRightsRequestDataModel ToDataModel(this DataRightsRequest request)
    {
        return new DataRightsRequestDataModel(request);
    }

    public static DataRightsRequest ToDomain(this DataRightsRequestDataModel dataModel)
    {
        return dataModel.ToDomain();
    }
}
