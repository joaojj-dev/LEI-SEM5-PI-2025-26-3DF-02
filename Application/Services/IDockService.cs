using Domain.Model.Dock;
using Domain.Model.VesselType;

namespace Application.Services;

/// <summary>
/// Interface que define o contrato para o serviço de gestão de Docks
/// Implementa as operações de negócio necessárias para a User Story:
/// "As a Port Authority Officer, I want to register and update docks"
/// </summary>
public interface IDockService
{
    /// <summary>
    /// Regista um novo dock no sistema portuário
    /// </summary>
    /// <param name="name">Nome ou número identificativo do dock</param>
    /// <param name="location">Localização específica dentro do porto</param>
    /// <param name="length">Comprimento físico do dock em metros</param>
    /// <param name="depth">Profundidade do dock em metros</param>
    /// <param name="maxDraft">Calado máximo permitido em metros</param>
    /// <param name="allowedVesselTypeIds">IDs dos tipos de embarcações permitidos</param>
    /// <returns>Entidade Dock criada com ID atribuído</returns>
    Task<Dock> RegisterDockAsync(string name, string location, double length, double depth, double maxDraft, List<int> allowedVesselTypeIds);

    /// <summary>
    /// Atualiza um dock existente no sistema
    /// </summary>
    /// <param name="id">ID do dock a ser atualizado</param>
    /// <param name="name">Novo nome ou número do dock</param>
    /// <param name="location">Nova localização do dock</param>
    /// <param name="length">Novo comprimento do dock</param>
    /// <param name="depth">Nova profundidade do dock</param>
    /// <param name="maxDraft">Novo calado máximo</param>
    /// <param name="allowedVesselTypeIds">Novos IDs dos tipos de embarcações permitidos</param>
    /// <returns>Entidade Dock atualizada</returns>
    Task<Dock> UpdateDockAsync(int id, string name, string location, double length, double depth, double maxDraft, List<int> allowedVesselTypeIds);

    /// <summary>
    /// Obtém todos os docks registados no sistema
    /// </summary>
    /// <returns>Lista de todos os docks</returns>
    Task<IEnumerable<Dock>> GetAllDocksAsync();

    /// <summary>
    /// Obtém um dock específico pelo seu ID
    /// </summary>
    /// <param name="id">ID do dock a ser obtido</param>
    /// <returns>Entidade Dock ou null se não encontrado</returns>
    Task<Dock?> GetDockByIdAsync(int id);

    /// <summary>
    /// Remove um dock do sistema
    /// </summary>
    /// <param name="id">ID do dock a ser removido</param>
    /// <returns>True se removido com sucesso, false se não encontrado</returns>
    Task<bool> DeleteDockAsync(int id);

    /// <summary>
    /// Pesquisa e filtra docks por critérios específicos
    /// Implementa o requisito: "Docks must be searchable and filterable by name, vessel type, and location"
    /// </summary>
    /// <param name="name">Filtro opcional por nome (busca parcial)</param>
    /// <param name="vesselTypeId">Filtro opcional por ID do tipo de embarcação</param>
    /// <param name="location">Filtro opcional por localização (busca parcial)</param>
    /// <returns>Lista de docks que correspondem aos critérios</returns>
    Task<IEnumerable<Dock>> SearchDocksAsync(string? name = null, int? vesselTypeId = null, string? location = null);
}
