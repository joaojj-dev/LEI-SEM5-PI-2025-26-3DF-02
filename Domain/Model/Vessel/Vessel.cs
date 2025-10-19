// Domain/Model/Vessel/Vessel.cs
using Domain.Model.VesselType;

namespace Domain.Model.Vessel
{
    public class Vessel
    {
        public int Id { get; private set; }
        public ImoNumber ImoNumber { get; private set; }
        public VesselName Name { get; private set; }
        public VesselType.VesselType VesselType { get; private set; }
        public OperatorName Operator { get; private set; }

        // Mantive assinatura compatível com o resto do código: recebe strings e cria VOs internamente
        public Vessel(string imoNumber, string name, VesselType.VesselType vesselType, string operatorName)
        {
            ImoNumber = ImoNumber.Create(imoNumber);
            Name = VesselName.Create(name);
            VesselType = vesselType;
            Operator = OperatorName.Create(operatorName);
        }

        public void SetId(int id) => Id = id;
        private Vessel() { }

        // Métodos de atualização recebem strings por compatibilidade
        public void UpdateName(string name) => Name = VesselName.Create(name);
        public void UpdateOperator(string operatorName) => Operator = OperatorName.Create(operatorName);
        public void UpdateVesselType(VesselType.VesselType vesselType) => VesselType = vesselType;
    }
}
