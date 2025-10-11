using Domain.Model.Dock;
using Domain.Model.VesselType;

namespace Domain.Factory;

/// <summary>
/// Factory para criação de entidades Dock seguindo o padrão Factory do projeto
/// Encapsula a lógica de criação e validação de todos os value objects necessários
/// </summary>
public class DockFactory : IDockFactory
{
    /// <summary>
    /// Cria uma nova entidade Dock com ID gerado automaticamente pela base de dados
    /// Aplica todas as validações através dos value objects
    /// </summary>
    /// <param name="name">Nome ou número do dock</param>
    /// <param name="location">Localização dentro do porto</param>
    /// <param name="length">Comprimento em metros</param>
    /// <param name="depth">Profundidade em metros</param>
    /// <param name="maxDraft">Calado máximo permitido em metros</param>
    /// <param name="allowedVesselTypes">Lista de tipos de embarcações permitidos</param>
    /// <returns>Nova entidade Dock com ID temporário (será substituído pela base de dados)</returns>
    public Dock NewDock(string name, string location, double length, double depth,
                        double maxDraft, List<VesselType> allowedVesselTypes)
    {
        return new Dock
        {
            Id = new DockId(), // Will be set by database auto-increment
            Name = new DockName(name),
            Location = new DockLocation(location),
            Length = new DockLength(length),
            Depth = new DockDepth(depth),
            MaxDraft = new DockMaxDraft(maxDraft),
            AllowedVesselTypes = new AllowedVesselTypes(allowedVesselTypes),
            CreatedTime = new DockCreatedTime(DateTime.UtcNow),
            UpdatedTime = new DockUpdatedTime(DateTime.UtcNow)
        };
    }
}
