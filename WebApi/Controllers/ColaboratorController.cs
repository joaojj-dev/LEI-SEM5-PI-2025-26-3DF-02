using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using Application.Services;
using Application.DTO;

namespace WebApi.Controllers
{
    [Route("api/collaborator")]
    [ApiController]
    [Authorize]
    public class ColaboratorController : ControllerBase
    {   
        private readonly ColaboratorService _colaboratorService;

        List<string> _errorMessages = new List<string>();

        public ColaboratorController(ColaboratorService colaboratorService)
        {
            _colaboratorService = colaboratorService;
        }

        // GET: api/Colaborator
        [HttpGet]
        [Authorize(Policy = "AllRoles")]
        public async Task<ActionResult<IEnumerable<ColaboratorDTO>>> GetColaborators()
        {
            IEnumerable<ColaboratorDTO> colabsDto = await _colaboratorService.GetAllWithAddress();

            return Ok(colabsDto);
        }


        // GET: api/Colaborator/5
        [HttpGet("{id}")]
        [Authorize(Policy = "AllRoles")]
        public async Task<ActionResult<ColaboratorDTO>> GetColaboratorById(long id)
        {
            var colaboratorDto = await _colaboratorService.GetByIdWithAddress(id);

            if (colaboratorDto == null)
            {
                return NotFound();
            }

            return Ok(colaboratorDto);
        }

        // GET: api/Colaborator/a@bc
        [HttpGet("email/{email}")]
        [Authorize(Policy = "AllRoles")]
        public async Task<ActionResult<ColaboratorDTO>> GetColaboratorByEmail(string email)
        {
            var colaboratorDto = await _colaboratorService.GetByEmailWithAddress(email);

            if (colaboratorDto == null)
            {
                return NotFound();
            }

            return Ok(colaboratorDto);
        }


        // PUT: api/Colaborator/a@bc
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{email}")]
        [Authorize(Policy = "LogisticsOrAdmin")]
        public async Task<IActionResult> PutColaborator(string email, ColaboratorDTO colaboratorDto)
        {
            if (email != colaboratorDto.Email)
            {
                return BadRequest();
            }

            bool wasUpdated = await _colaboratorService.Update(email, colaboratorDto, _errorMessages);

            if (!wasUpdated /* && _errorMessages.Any() */)
            {
                return BadRequest(_errorMessages);
            }

            return Ok();
        }

        // POST: api/Colaborator
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        [Authorize(Policy = "LogisticsOrAdmin")]
        public async Task<ActionResult<ColaboratorDTO>> PostColaborator(ColaboratorDTO colaboratorDto)
        {
            ColaboratorDTO? colaboratorResultDto = await _colaboratorService.Add(colaboratorDto, _errorMessages);

            if(colaboratorResultDto != null)
                return CreatedAtAction(nameof(GetColaboratorByEmail), new { email = colaboratorDto.Email }, colaboratorResultDto);
            else
                return BadRequest(_errorMessages);
        }

        // // DELETE: api/Colaborator/5
        // [HttpDelete("{email}")]
        // public async Task<IActionResult> DeleteColaborator(string email)
        // {
        //     var colaborator = await _context.Colaboradores.FindAsync(email);
        //     if (colaborator == null)
        //     {
        //         return NotFound();
        //     }

        //     _context.Colaboradores.Remove(colaborator);
        //     await _context.SaveChangesAsync();

        //     return NoContent();
        // }

    }
}
