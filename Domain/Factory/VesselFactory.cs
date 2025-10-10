namespace Domain.Factory;

using Domain.Model.Vessel;
using Domain.Model.VesselType;

public class VesselFactory : IVesselFactory
{
    public Vessel NewVessel(string imoNumber, string name, VesselType vesselType, string operatorName)
    {
        return new Vessel(imoNumber, name, vesselType, operatorName);
    }
}