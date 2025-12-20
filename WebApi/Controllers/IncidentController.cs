using Application.DTO.Incident;
using Application.Services.Incident;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Policy = "LogisticsOrAdmin")]
    public class IncidentController : ControllerBase
    {
        private readonly IIncidentService _incidentService;

        public IncidentController(IIncidentService incidentService)
        {
            _incidentService = incidentService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<IncidentDto>>> GetIncidents(
            [FromQuery] string? vesselId,
            [FromQuery] DateTime? start,
            [FromQuery] DateTime? end,
            [FromQuery] bool? active,
            [FromQuery] string? severity)
        {
            IEnumerable<IncidentDto> incidents;

            // Use the unified search method
            incidents = await _incidentService.SearchIncidentsAsync(vesselId, start, end, active, severity);

            return Ok(incidents);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<IncidentDto>> GetIncident(Guid id)
        {
            var incident = await _incidentService.GetIncidentByIdAsync(id);
            if (incident == null)
            {
                return NotFound();
            }
            return Ok(incident);
        }

        [HttpPost]
        public async Task<ActionResult<IncidentDto>> CreateIncident(CreateIncidentDto dto)
        {
            try
            {
                var incident = await _incidentService.CreateIncidentAsync(dto);
                return CreatedAtAction(nameof(GetIncident), new { id = incident.Id }, incident);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<IncidentDto>> UpdateIncident(Guid id, UpdateIncidentDto dto)
        {
            try
            {
                var incident = await _incidentService.UpdateIncidentAsync(id, dto);
                if (incident == null)
                {
                    return NotFound();
                }
                return Ok(incident);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteIncident(Guid id)
        {
            var result = await _incidentService.DeleteIncidentAsync(id);
            if (!result)
            {
                return NotFound();
            }
            return NoContent();
        }

        [HttpGet("types")]
        public async Task<ActionResult<IEnumerable<IncidentTypeDto>>> GetIncidentTypes()
        {
            var types = await _incidentService.GetAllIncidentTypesAsync();
            return Ok(types);
        }

        [HttpPost("types")]
        public async Task<ActionResult<IncidentTypeDto>> CreateIncidentType(CreateIncidentTypeDto dto)
        {
            var type = await _incidentService.CreateIncidentTypeAsync(dto);
            return CreatedAtAction(nameof(GetIncidentTypes), new { id = type.Id }, type);
        }

        [HttpGet("types/{id}")]
        public async Task<ActionResult<IncidentTypeDto>> GetIncidentType(Guid id)
        {
            var type = await _incidentService.GetIncidentTypeByIdAsync(id);
            if (type == null)
            {
                return NotFound();
            }
            return Ok(type);
        }

        [HttpPut("types/{id}")]
        public async Task<ActionResult<IncidentTypeDto>> UpdateIncidentType(Guid id, CreateIncidentTypeDto dto)
        {
            var type = await _incidentService.UpdateIncidentTypeAsync(id, dto);
            if (type == null)
            {
                return NotFound();
            }
            return Ok(type);
        }
    }
}
