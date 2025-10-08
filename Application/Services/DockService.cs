using Domain.Model.Dock;
using Domain.Model.VesselType;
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
        // Validação e conversão dos IDs de VesselType para entidades completas
        var vesselTypes = new List<VesselType>();
        foreach (var id in allowedVesselTypeIds)
        {
            // Busca cada VesselType pelo ID para garantir que existe
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(new VesselTypeId(id));
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }

        // Usa o Factory para criar a entidade Dock com todas as validações
        var dock = _dockFactory.NewDock(name, location, length, depth, maxDraft, vesselTypes);

        // Persistência através do repositório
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
        // Conversão e validação dos VesselTypes (mesmo processo do RegisterDockAsync)
        var vesselTypes = new List<VesselType>();
        foreach (var vesselTypeId in allowedVesselTypeIds)
        {
            var vesselType = await _vesselTypeRepository.GetVesselTypeById(new VesselTypeId(vesselTypeId));
            if (vesselType != null)
                vesselTypes.Add(vesselType);
        }

        // Busca o dock existente pelo ID
        var dock = await _dockRepository.GetById(new DockId(id));
        
        // Validação de existência - regra de negócio crítica
        if (dock == null)
            throw new ArgumentException("Dock not found");

        // Atualização de todas as propriedades com novos value objects
        dock.Name = new DockName(name);
        dock.Location = new DockLocation(location);
        dock.Length = new DockLength(length);
        dock.Depth = new DockDepth(depth);
        dock.MaxDraft = new DockMaxDraft(maxDraft);
        dock.AllowedVesselTypes = new AllowedVesselTypes(vesselTypes);
        dock.UpdatedTime = new DockUpdatedTime(DateTime.UtcNow); // Atualiza timestamp

        // Persistência das alterações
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
        // Obtém todos os docks (em produção poderia usar paginação)
        var allDocks = await _dockRepository.GetAll();

        // Busca o VesselType se foi fornecido um ID para filtragem
        VesselType? vesselType = null;
        if (vesselTypeId.HasValue)
        {
            vesselType = await _vesselTypeRepository.GetVesselTypeById(new VesselTypeId(vesselTypeId.Value));
        }

        // Aplicação de filtros usando LINQ - permite combinação de critérios
        return allDocks.Where(dock =>
            // Filtro por nome: busca parcial case-insensitive
            (string.IsNullOrEmpty(name) || dock.Name.Name.Contains(name, StringComparison.OrdinalIgnoreCase)) &&
            // Filtro por tipo de embarcação: verifica se está na lista de permitidos
            (vesselType == null || dock.AllowedVesselTypes.AllowedTypes.Contains(vesselType)) &&
            // Filtro por localização: busca parcial case-insensitive
            (string.IsNullOrEmpty(location) || dock.Location.Location.Contains(location, StringComparison.OrdinalIgnoreCase))
        );
    }

    /// <summary>
    /// Obtém um dock específico pelo ID - operação básica de consulta
    /// </summary>
    public async Task<Dock?> GetDockByIdAsync(int id)
    {
        return await _dockRepository.GetById(new DockId(id));
    }

    /// <summary>
    /// Obtém todos os docks do sistema - operação de listagem completa
    /// </summary>
    public async Task<IEnumerable<Dock>> GetAllDocksAsync()
    {
        return await _dockRepository.GetAll();
    }

    // ...existing code... (métodos antigos mantidos para compatibilidade)
}
