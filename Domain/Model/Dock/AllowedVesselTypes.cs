namespace Domain.Model.Dock;

// Value object que encapsula a lista de tipos de navio permitidos numa doca
public class AllowedVesselTypes
{
    // Lista somente leitura de tipos de navio permitidos
    public IReadOnlyList<Domain.Model.VesselType.VesselType> AllowedTypes { get; private set; }

    // Construtor que valida a coleção recebida e assegura imutabilidade externa
    public AllowedVesselTypes(IEnumerable<Domain.Model.VesselType.VesselType> vesselTypes)
    {
        if (vesselTypes == null)
        {
            throw new ArgumentNullException(nameof(vesselTypes), "VesselTypes não pode ser null.");
        }

        var vesselTypesList = vesselTypes.ToList();

        if (vesselTypesList.Any(vt => vt == null))
        {
            throw new ArgumentException("VesselTypes não pode conter valores null.", nameof(vesselTypes));
        }
        
        // Armazena como lista somente leitura para evitar alterações externas
        AllowedTypes = vesselTypesList.AsReadOnly();
    }
}