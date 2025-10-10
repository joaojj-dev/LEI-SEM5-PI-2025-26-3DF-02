namespace Domain.Factory;

using Domain.Model.Vessel;
using Domain.Model.VesselType;

public interface IVesselFactory
{
    Vessel NewVessel(string imoNumber, string name, VesselType vesselType, string operatorName);
}