using DataModel.Model;
using Domain.Model;

namespace DataModel.Mapper;

public static class PolicyAcknowledgementMapper
{
    public static PolicyAcknowledgementDataModel ToDataModel(this PolicyAcknowledgement ack)
    {
        return new PolicyAcknowledgementDataModel(ack);
    }

    public static PolicyAcknowledgement ToDomain(this PolicyAcknowledgementDataModel ack)
    {
        return ack.ToDomain();
    }
}
