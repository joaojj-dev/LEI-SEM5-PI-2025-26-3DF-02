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
    /// <returns>Entidade Dock criada com ID gerado automaticamente</returns>
    Task<Dock> RegisterDockAsync(string name, string location, double length, double depth, double maxDraft, List<int> allowedVesselTypeIds);
    
    /// <summary>
    /// Atualiza as informações de um dock existente
    /// Permite ao Port Authority Officer corrigir ou modificar dados
    /// </summary>
    /// <param name="id">ID único do dock a ser atualizado</param>
    /// <param name="name">Novo nome ou número do dock</param>
    /// <param name="location">Nova localização dentro do porto</param>
    /// <param name="length">Novo comprimento do dock em metros</param>
    /// <param name="depth">Nova profundidade do dock em metros</param>
    /// <param name="maxDraft">Novo calado máximo permitido em metros</param>
    /// <param name="allowedVesselTypeIds">Novos IDs dos tipos de embarcações permitidos</param>
    /// <returns>Entidade Dock atualizada</returns>
    /// <exception cref="ArgumentException">Lançada quando o dock não é encontrado</exception>
    Task<Dock> UpdateDockAsync(int id, string name, string location, double length, double depth, double maxDraft, List<int> allowedVesselTypeIds);
    
    /// <summary>
    /// Pesquisa e filtra docks com base nos critérios especificados
    /// Implementa o requisito: "Docks must be searchable and filterable"
    /// </summary>
    /// <param name="name">Filtro opcional por nome (busca parcial, case-insensitive)</param>
    /// <param name="vesselTypeId">Filtro opcional por tipo de embarcação permitido</param>
    /// <param name="location">Filtro opcional por localização (busca parcial, case-insensitive)</param>
    /// <returns>Coleção de docks que correspondem aos critérios</returns>
    Task<IEnumerable<Dock>> SearchDocksAsync(string? name = null, int? vesselTypeId = null, string? location = null);
    
    /// <summary>
    /// Obtém um dock específico pelo seu identificador único
    /// </summary>
    /// <param name="id">ID único do dock</param>
    /// <returns>Entidade Dock correspondente ou null se não encontrado</returns>
    Task<Dock?> GetDockByIdAsync(int id);
    
    /// <summary>
    /// Obtém todos os docks registados no sistema
    /// </summary>
    /// <returns>Coleção completa de todos os docks</returns>
    Task<IEnumerable<Dock>> GetAllDocksAsync();
}
