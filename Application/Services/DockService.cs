using Domain.Model.VesselType;
using Domain.Model.Dock;
using Domain.IRepository;
using Domain.Factory;

namespace Application.Services;

/// <summary>
/// Implementação do serviço de gestão de Docks
/// Contém a lógica de negócio para registar, atualizar e pesquisar docks
/// Segue os princípios da Clean Architecture separando regras de negócio da infraestrutura
/// </summary>
public class DockService : IDockService
{
    // Dependências injetadas para acesso aos dados e criação de entidades
    private readonly IDockRepository _dockRepository;
    private readonly IVesselTypeRepository _vesselTypeRepository;
    private readonly IDockFactory _dockFactory;

    /// <summary>
    /// Construtor que recebe os repositórios e factory por injeção de dependências
    /// Permite testabilidade e desacoplamento da camada de dados
    /// </summary>
    /// <param name="dockRepository">Repositório para operações com docks</param>
    /// <param name="vesselTypeRepository">Repositório para validar tipos de embarcações</param>
    /// <param name="dockFactory">Factory para criação consistente de entidades Dock</param>
    public DockService(IDockRepository dockRepository, IVesselTypeRepository vesselTypeRepository, IDockFactory dockFactory)
    {
        _dockRepository = dockRepository;
        _vesselTypeRepository = vesselTypeRepository;
        _dockFactory = dockFactory;
    }

    /// <summary>
    /// Regista um novo dock no sistema usando IDs de tipos de embarcação
    /// Implementa a regra de negócio: "Officer must specify the vessel types allowed to berth there"
    /// </summary>
    public async Task<Dock> RegisterDockAsync(string name, string location,
        double length, double depth, double maxDraft, List<int> allowedVesselTypeIds)
    {
        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        foreach (var id in allowedVesselTypeIds)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(id);
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }
        var dock = _dockFactory.NewDock(name, location, length, depth, maxDraft, vesselTypes);
        await _dockRepository.Add(dock);
        return dock;
    }

    /// <summary>
    /// Atualiza um dock existente com novos dados
    /// Implementa validação de existência e atualiza timestamp automaticamente
    /// </summary>
    public async Task<Dock> UpdateDockAsync(int id, string name, string location,
        double length, double depth, double maxDraft, List<int> allowedVesselTypeIds)
    {
        var vesselTypes = new List<Domain.Model.VesselType.VesselType>();
        foreach (var vesselTypeId in allowedVesselTypeIds)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(vesselTypeId);
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }
        var dock = await _dockRepository.GetById(new DockId(id));
        if (dock == null)
            throw new ArgumentException("Dock not found");
        dock.Name = new DockName(name);
        dock.Location = new DockLocation(location);
        dock.Length = new DockLength(length);
        dock.Depth = new DockDepth(depth);
        dock.MaxDraft = new DockMaxDraft(maxDraft);
        dock.AllowedVesselTypes = new AllowedVesselTypes(vesselTypes);
        dock.UpdatedTime = new DockUpdatedTime(DateTime.UtcNow);
        await _dockRepository.Update(dock);
        return dock;
    }

    /// <summary>
    /// Implementa pesquisa e filtragem de docks conforme critérios especificados
    /// Atende ao requisito: "searchable and filterable by name, vessel type, and location"
    /// </summary>
    public async Task<IEnumerable<Dock>> SearchDocksAsync(string? name = null,
        int? vesselTypeId = null, string? location = null)
    {
        var allDocks = await _dockRepository.GetAll();
        Domain.Model.VesselType.VesselType? vesselType = null;
        if (vesselTypeId.HasValue)
        {
            vesselType = await _vesselTypeRepository.GetVesselTypeById(vesselTypeId.Value);
        }
        return allDocks.Where(dock =>
            (string.IsNullOrEmpty(name) || dock.Name.Name.Contains(name, StringComparison.OrdinalIgnoreCase)) &&
            (vesselType == null || dock.AllowedVesselTypes.AllowedTypes.Contains(vesselType)) &&
            (string.IsNullOrEmpty(location) || dock.Location.Location.Contains(location, StringComparison.OrdinalIgnoreCase))
        );
    }

    /// <summary>
    /// Obtém todos os docks registados no sistema
    /// Usado para listar a capacidade total do porto
    /// </summary>
    public async Task<IEnumerable<Dock>> GetAllDocksAsync()
    {
        return await _dockRepository.GetAll();
    }

    /// <summary>
    /// Obtém um dock específico pelo seu ID
    /// Retorna null se o dock não for encontrado
    /// </summary>
    public async Task<Dock?> GetDockByIdAsync(int id)
    {
        return await _dockRepository.GetById(new DockId(id));
    }

    /// <summary>
    /// Remove um dock do sistema
    /// Retorna true se removido com sucesso, false se não encontrado
    /// </summary>
    public async Task<bool> DeleteDockAsync(int id)
    {
        var dock = await _dockRepository.GetById(new DockId(id));
        if (dock == null)
            return false;

        await _dockRepository.Delete(dock);
        return true;
    }
}
