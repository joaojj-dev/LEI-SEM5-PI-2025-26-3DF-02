using Application.DTO;
using Application.Services;
using Microsoft.AspNetCore.Mvc;
using System;

namespace WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StorageAreaController : ControllerBase
    {
        private readonly IStorageAreaService _service;
        public StorageAreaController(IStorageAreaService service)
        {
            _service = service;
        }

        [HttpPost]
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
                return BadRequest(ex.Message);
            }
        }
    }
}