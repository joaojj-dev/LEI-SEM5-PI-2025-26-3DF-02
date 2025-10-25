using Application.Services;
using Application.DTO.Vessel;
using Microsoft.AspNetCore.Mvc;



[ApiController]
[Route("api/[controller]")]
public class VesselController : ControllerBase
{
    private readonly IVesselService _vesselService;

    public VesselController(IVesselService vesselService)
    {
        _vesselService = vesselService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var vessels = await _vesselService.GetAllVessels();
        return Ok(vessels);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var vessel = await _vesselService.GetVesselById(id);
        return vessel != null ? Ok(vessel) : NotFound();
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVesselDto dto)
    {
        var errors = new List<string>();
        var vessel = await _vesselService.CreateVessel(dto, errors);
        if (vessel == null)
            return BadRequest(errors);
        return CreatedAtAction(nameof(GetById), new { id = vessel.Id }, vessel);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateVesselDto dto)
    {
        var errors = new List<string>();
        var success = await _vesselService.UpdateVessel(id, dto, errors);
        if (!success)
            return BadRequest(errors);
        return NoContent();
    }
    
}