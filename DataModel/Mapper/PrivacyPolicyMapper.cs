using DataModel.Model;
using Domain.Model;

namespace DataModel.Mapper;

public static class PrivacyPolicyMapper
{
    public static PrivacyPolicyDataModel ToDataModel(this PrivacyPolicy policy)
    {
        return new PrivacyPolicyDataModel(policy);
    }

    public static PrivacyPolicy ToDomain(this PrivacyPolicyDataModel dataModel)
    {
        return dataModel.ToDomain();
    }
}
