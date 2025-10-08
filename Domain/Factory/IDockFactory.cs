using Domain.Model.Dock;
using Domain.Model.VesselType;

namespace Domain.Factory;

/// <summary>
/// Interface para o Factory de criação de Docks
/// Define o contrato para criação consistente de entidades Dock
/// </summary>
public interface IDockFactory
{
    /// <summary>
    /// Cria uma nova entidade Dock com todos os value objects validados
    /// </summary>
    /// <param name="name">Nome ou número do dock</param>
    /// <param name="location">Localização dentro do porto</param>
    /// <param name="length">Comprimento em metros</param>
    /// <param name="depth">Profundidade em metros</param>
    /// <param name="maxDraft">Calado máximo permitido em metros</param>
    /// <param name="allowedVesselTypes">Lista de tipos de embarcações permitidos</param>
    /// <returns>Nova entidade Dock completamente validada</returns>
    Dock NewDock(string name, string location, double length, double depth, 
                 double maxDraft, List<VesselType> allowedVesselTypes);
}
