using Application.DTO;
using Application.Services.StorageArea;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers
{
[ApiController]
[Route("api/StorageArea")]
[Authorize]
public class StorageAreaController : ControllerBase
    {
        private readonly IStorageAreaService _service;
        public StorageAreaController(IStorageAreaService service)
        {
            _service = service;
        }

        [HttpPost]
        [Authorize(Policy = "PortAuthorityOrAdmin")]
        public IActionResult Register([FromBody] StorageAreaDTO dto)
        {
            try
            {
                var result = _service.Register(dto);
                return CreatedAtAction(nameof(Register), new { id = result.Id }, result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }
        
        // GET: api/StorageArea
        [HttpGet]
        [Authorize(Policy = "AllRoles")]
        public IActionResult GetAll()
        {
            try
            {
                var result = _service.GetAll();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // GET: api/StorageArea/{id}
        [HttpGet("{id}")]
        [Authorize(Policy = "AllRoles")]
        public IActionResult GetById(int id)
        {
            try
            {
                var result = _service.GetById(id);
                return result == null 
                    ? NotFound(new { error = $"StorageArea with ID {id} not found." })
                    : Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // ANTIGO
        /*[HttpPut("{id}")]
        [Authorize(Policy = "PortAuthorityOrAdmin")]
        public IActionResult Update(int id, [FromBody] StorageAreaDTO dto)
        {
            try
            {
                var result = _service.Update(id, dto);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }*/

        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] StorageAreaDTO dto)
        {
            try
            {
                var result = _service.Update(id, dto);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        
        [HttpDelete("{id}")]
        [Authorize(Policy = "PortAuthorityOrAdmin")]
        public IActionResult Delete(int id)
        {
            try
            {
                var success = _service.Delete(id);
                if (!success)
                    return NotFound(new { error = "StorageArea not found." });
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
