using Application.DTO.Dock;
using Application.Services;
using Application.Mappers;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

/// <summary>
/// Controller REST API para gestão de Docks no sistema portuário
/// Implementa os endpoints necessários para a User Story:
/// "As a Port Authority Officer, I want to register and update docks"
/// 
/// Endpoints disponíveis:
/// - GET /api/dock - Lista todos os docks
/// - GET /api/dock/{id} - Obtém dock específico
/// - GET /api/dock/search - Pesquisa e filtra docks
/// - POST /api/dock - Cria novo dock
/// - PUT /api/dock/{id} - Atualiza dock existente
/// </summary>
[Route("api/dock")]
[ApiController]
public class DockController : ControllerBase
{
    // Dependências injetadas seguindo padrão de Dependency Injection
    private readonly IDockService _dockService;
    private readonly ILogger<DockController> _logger;

    /// <summary>
    /// Construtor que recebe as dependências por injeção
    /// </summary>
    /// <param name="dockService">Serviço de negócio para operações com docks</param>
    /// <param name="logger">Logger para auditoria e debugging</param>
    public DockController(IDockService dockService, ILogger<DockController> logger)
    {
        _dockService = dockService;
        _logger = logger;
    }

    /// <summary>
    /// GET /api/dock
    /// Obtém lista completa de todos os docks registados no sistema
    /// Usado pelo Port Authority Officer para visualizar capacidade total do porto
    /// </summary>
    /// <returns>Lista de DockDto com todas as informações dos docks</returns>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DockDto>>> GetDocks()
    {
        _logger.LogInformation("=== GetDocks called ===");
        
        try
        {
            // Chama o serviço de negócio para obter dados
            var docks = await _dockService.GetAllDocksAsync();
            
            // Converte entidades Domain para DTOs usando o Mapper
            var dockDtos = DockMapper.ToDto(docks);
            
            _logger.LogInformation("Retrieved {Count} docks", dockDtos.Count());
            return Ok(dockDtos); // HTTP 200 com lista de docks
        }
        catch (Exception ex)
        {
            // Log do erro para auditoria e debugging
            _logger.LogError(ex, "Exception occurred during GetDocks");
            return BadRequest(new { Error = "An error occurred while retrieving docks", Details = ex.Message });
        }
    }

    /// <summary>
    /// GET /api/dock/{id}
    /// Obtém um dock específico pelo seu identificador único
    /// Permite ao oficial portuário consultar detalhes de um dock específico
    /// </summary>
    /// <param name="id">ID único do dock</param>
    /// <returns>DockDto com informações completas ou NotFound se não existir</returns>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<DockDto>> GetDockById(int id)
    {
        try
        {
            // Busca o dock pelo ID através do serviço
            var dock = await _dockService.GetDockByIdAsync(id);
            
            // Verifica se o dock existe
            if (dock == null)
            {
                return NotFound($"Dock with ID {id} not found"); // HTTP 404
            }
            
            // Converte para DTO e retorna
            var dockDto = DockMapper.ToDto(dock);
            return Ok(dockDto); // HTTP 200 com dados do dock
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception occurred while getting dock by ID {Id}", id);
            return BadRequest(new { Error = "An error occurred while retrieving dock", Details = ex.Message });
        }
    }

    /// <summary>
    /// GET /api/dock/search?name=&vesselTypeId=&location=
    /// Implementa pesquisa e filtragem de docks conforme critérios especificados
    /// Atende ao requisito: "Docks must be searchable and filterable by name, vessel type, and location"
    /// 
    /// Exemplos de uso:
    /// - /api/dock/search?name=Terminal - busca docks com "Terminal" no nome
    /// - /api/dock/search?location=Norte - busca docks na localização "Norte"
    /// - /api/dock/search?vesselTypeId=1 - busca docks que permitem embarcações tipo 1
    /// - /api/dock/search?name=A&location=Sul&vesselTypeId=2 - filtros combinados
    /// </summary>
    /// <param name="name">Filtro opcional por nome (busca parcial)</param>
    /// <param name="vesselTypeId">Filtro opcional por tipo de embarcação permitido</param>
    /// <param name="location">Filtro opcional por localização (busca parcial)</param>
    /// <returns>Lista de docks que correspondem aos critérios de pesquisa</returns>
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<DockDto>>> SearchDocks(
        [FromQuery] string? name = null,
        [FromQuery] int? vesselTypeId = null,
        [FromQuery] string? location = null)
    {
        try
        {
            // Chama o serviço com os filtros especificados
            var docks = await _dockService.SearchDocksAsync(name, vesselTypeId, location);
            
            // Converte resultados para DTOs
            var dockDtos = DockMapper.ToDto(docks);
            return Ok(dockDtos); // HTTP 200 com resultados da pesquisa
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception occurred during dock search");
            return BadRequest(new { Error = "An error occurred while searching docks", Details = ex.Message });
        }
    }

    /// <summary>
    /// POST /api/dock
    /// Cria um novo dock no sistema portuário
    /// Implementa o requisito principal: "I want to register docks"
    /// 
    /// Validações aplicadas:
    /// - Nome obrigatório e não vazio
    /// - Localização obrigatória e não vazia
    /// - Dimensões físicas devem ser positivas (length, depth, maxDraft > 0)
    /// - Pelo menos um tipo de embarcação deve ser especificado
    /// </summary>
    /// <param name="createDockDto">Dados do dock a ser criado</param>
    /// <returns>DockDto criado com ID gerado ou BadRequest em caso de erro</returns>
    [HttpPost]
    public async Task<ActionResult<DockDto>> CreateDock([FromBody] CreateDockDto createDockDto)
    {
        _logger.LogInformation("=== CreateDock called ===");
        _logger.LogInformation("Request data: {@CreateDockDto}", createDockDto);

        try
        {
            // Validações de negócio no nível da API
            if (string.IsNullOrWhiteSpace(createDockDto.Name))
            {
                return BadRequest("Dock name is required"); // HTTP 400
            }

            if (string.IsNullOrWhiteSpace(createDockDto.Location))
            {
                return BadRequest("Dock location is required"); // HTTP 400
            }

            // Validações das características físicas do dock
            if (createDockDto.Length <= 0)
            {
                return BadRequest("Dock length must be greater than 0"); // HTTP 400
            }

            if (createDockDto.Depth <= 0)
            {
                return BadRequest("Dock depth must be greater than 0"); // HTTP 400
            }

            if (createDockDto.MaxDraft <= 0)
            {
                return BadRequest("Dock max draft must be greater than 0"); // HTTP 400
            }

            // Validação dos tipos de embarcação permitidos
            if (createDockDto.AllowedVesselTypeIds?.Any() != true)
            {
                return BadRequest("At least one allowed vessel type is required"); // HTTP 400
            }

            // Chama o serviço para criar o dock
            var dock = await _dockService.RegisterDockAsync(
                createDockDto.Name,
                createDockDto.Location,
                createDockDto.Length,
                createDockDto.Depth,
                createDockDto.MaxDraft,
                createDockDto.AllowedVesselTypeIds);

            // Converte para DTO e retorna com localização do recurso criado
            var dockDto = DockMapper.ToDto(dock);
            _logger.LogInformation("Dock created successfully with ID: {Id}", dockDto.Id);
            
            // HTTP 201 Created com header Location apontando para o novo recurso
            return CreatedAtAction(nameof(GetDockById), new { id = dockDto.Id }, dockDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception occurred during dock creation");
            return BadRequest(new { Error = "An error occurred while creating dock", Details = ex.Message });
        }
    }

    /// <summary>
    /// PUT /api/dock/{id}
    /// Atualiza um dock existente no sistema
    /// Implementa o requisito: "I want to update docks"
    /// 
    /// Permite ao Port Authority Officer:
    /// - Corrigir informações incorretas
    /// - Atualizar características físicas após obras
    /// - Modificar tipos de embarcações permitidos
    /// - Alterar localização ou nome por questões organizacionais
    /// </summary>
    /// <param name="id">ID do dock a ser atualizado</param>
    /// <param name="updateDockDto">Novos dados para o dock</param>
    /// <returns>DockDto atualizado ou NotFound se não existir</returns>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<DockDto>> UpdateDock(int id, [FromBody] UpdateDockDto updateDockDto)
    {
        _logger.LogInformation("=== UpdateDock called for ID: {Id} ===", id);
        _logger.LogInformation("Request data: {@UpdateDockDto}", updateDockDto);

        try
        {
            // Mesmas validações do CREATE - mantém consistência da API
            if (string.IsNullOrWhiteSpace(updateDockDto.Name))
            {
                return BadRequest("Dock name is required");
            }

            if (string.IsNullOrWhiteSpace(updateDockDto.Location))
            {
                return BadRequest("Dock location is required");
            }

            if (updateDockDto.Length <= 0)
            {
                return BadRequest("Dock length must be greater than 0");
            }

            if (updateDockDto.Depth <= 0)
            {
                return BadRequest("Dock depth must be greater than 0");
            }

            if (updateDockDto.MaxDraft <= 0)
            {
                return BadRequest("Dock max draft must be greater than 0");
            }

            if (updateDockDto.AllowedVesselTypeIds?.Any() != true)
            {
                return BadRequest("At least one allowed vessel type is required");
            }

            // Chama o serviço para atualizar o dock
            var dock = await _dockService.UpdateDockAsync(
                id,
                updateDockDto.Name,
                updateDockDto.Location,
                updateDockDto.Length,
                updateDockDto.Depth,
                updateDockDto.MaxDraft,
                updateDockDto.AllowedVesselTypeIds);

            // Converte para DTO e retorna
            var dockDto = DockMapper.ToDto(dock);
            _logger.LogInformation("Dock updated successfully with ID: {Id}", dockDto.Id);
            
            return Ok(dockDto); // HTTP 200 com dados atualizados
        }
        catch (ArgumentException ex)
        {
            // Erro específico quando dock não é encontrado
            _logger.LogWarning("Dock not found for update: {Id}", id);
            return NotFound(ex.Message); // HTTP 404
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Exception occurred during dock update");
            return BadRequest(new { Error = "An error occurred while updating dock", Details = ex.Message });
        }
    }
}
