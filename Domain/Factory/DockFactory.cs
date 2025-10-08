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
        // ID temporário - será substituído pela base de dados com valor sequencial
        var dockId = new DockId(0);
        
        // Cria timestamp atual para criação e atualização
        var currentTime = DateTime.UtcNow;
        
        // Cria entidade Dock com todos os value objects validados
        return new Dock
        {
            Id = dockId,
            Name = new DockName(name),                           // Validação do nome
            Location = new DockLocation(location),               // Validação da localização
            Length = new DockLength(length),                     // Validação do comprimento
            Depth = new DockDepth(depth),                        // Validação da profundidade
            MaxDraft = new DockMaxDraft(maxDraft),               // Validação do calado máximo
            AllowedVesselTypes = new AllowedVesselTypes(allowedVesselTypes), // Validação dos tipos permitidos
            CreatedTime = new DockCreatedTime(currentTime),      // Timestamp de criação
            UpdatedTime = new DockUpdatedTime(currentTime)       // Timestamp de atualização
        };
    }
}
