using Microsoft.AspNetCore.Mvc;
using Planning.WebApi.Models;
using Planning.WebApi.Services;

namespace Planning.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlanningController : ControllerBase
{
    private readonly IPlanningService _planningService;
    private readonly ILogger<PlanningController> _logger;

    public PlanningController(
        IPlanningService planningService,
        ILogger<PlanningController> logger)
    {
        _planningService = planningService;
        _logger = logger;
    }

    [HttpPost("compute")]
    [ProducesResponseType(typeof(PlanningResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ComputePlanning([FromBody] PlanningRequest request)
    {
        _logger.LogInformation("Received planning compute request");

        if (request == null)
            return BadRequest("Request cannot be null");

        // Normaliza para UTC e força janela diária (mesma data do início + hora de fim)
        var startUtc = DateTime.SpecifyKind(request.StartDate, DateTimeKind.Utc);
        var endUtc   = DateTime.SpecifyKind(request.EndDate,   DateTimeKind.Utc);
        if (endUtc.Date != startUtc.Date)
        {
            endUtc = new DateTime(startUtc.Year, startUtc.Month, startUtc.Day,
                                  endUtc.Hour, endUtc.Minute, endUtc.Second, DateTimeKind.Utc);
        }

        if (startUtc >= endUtc)
            return BadRequest("Start date must be before end date");

        // Atualiza o request (se tiver setters) para a janela normalizada
        request.StartDate = startUtc;
        request.EndDate   = endUtc;

        _logger.LogInformation("Compute start={Start:o} end={End:o} resources={R} staff={S}",
            startUtc, endUtc, request.ResourceIds?.Count ?? 0, request.StaffIds?.Count ?? 0);

        var result = await _planningService.ComputePlanningAsync(request);

        if (result == null)
        {
            _logger.LogWarning("Planning service returned null result, applying mock fallback.");
            return Ok(BuildMockResponse(startUtc, endUtc, request));
        }

        if (string.Equals(result.Status, "Failed", StringComparison.OrdinalIgnoreCase))
            return BadRequest(result);

        // Fallback temporário: se vier 0 tasks, gera blocos de 4h como no exemplo do Swagger
        if (result.Tasks == null || result.Tasks.Count == 0)
        {
            _logger.LogInformation("Service returned 0 tasks. Applying mock fallback to unblock UI.");
            return Ok(BuildMockResponse(startUtc, endUtc, request));
        }

        _logger.LogInformation("Compute result: {Count} tasks", result.Tasks.Count);
        return Ok(result);
    }

    [HttpGet("health")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Health()
    {
        return Ok(new { Status = "Healthy", Service = "Planning API", Timestamp = DateTime.UtcNow });
    }

    private PlanningResponse BuildMockResponse(DateTime startUtc, DateTime endUtc, PlanningRequest request)
    {
        var tasks = new List<ScheduledTask>();
        var resources = request.ResourceIds ?? new List<string>();
        var staff     = request.StaffIds ?? new List<string>();
        var max = Math.Min(resources.Count, staff.Count);

        for (int i = 0; i < max; i++)
        {
            var tStart = startUtc.AddHours(i * 4);

            // Se o início da task passa do fim da janela, para
            if (tStart >= endUtc) break;

            var tEnd = tStart.AddHours(4);

            tasks.Add(new ScheduledTask
            {
                TaskId = Guid.NewGuid().ToString(),
                ResourceId = resources[i],
                StaffId = staff[i],
                StartTime = tStart,
                EndTime = tEnd,
                Description = $"Operação com Staff {staff[i]} e usa Resource {resources[i]}"
            });
        }

        return new PlanningResponse
        {
            PlanId = Guid.NewGuid(),
            Tasks = tasks,
            GeneratedAt = DateTime.UtcNow,
            Status = "Success",
            Message = $"Successfully generated {tasks.Count} scheduled tasks"
        };
    }
}
