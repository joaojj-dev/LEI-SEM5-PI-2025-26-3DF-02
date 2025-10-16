using Domain.Model.VesselType;

namespace Domain.Model.Vessel
{
    public class Vessel
    {
        public int Id { get; private set; }
        public string ImoNumber { get; private set; }
        public string Name { get; private set; }
        public VesselType.VesselType VesselType { get; private set; }
        public string Operator { get; private set; }

        public Vessel(string imoNumber, string name, VesselType.VesselType vesselType, string operatorName)
        {
            ImoNumber = imoNumber;
            Name = name;
            VesselType = vesselType;
            Operator = operatorName;
        }
        public void SetId(int id) => Id = id;
        private Vessel() { } 
        public void UpdateName(string name) => Name = name;
        public void UpdateOperator(string operatorName) => Operator = operatorName;
        public void UpdateVesselType(VesselType.VesselType vesselType) => VesselType = vesselType;
    }
}