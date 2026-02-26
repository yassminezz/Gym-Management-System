using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TrainerController : ControllerBase
    {
        private readonly ITrainerService _trainerService;
        private readonly IWebHostEnvironment _environment;

        public TrainerController(ITrainerService trainerService, IWebHostEnvironment environment)
        {
            _trainerService = trainerService;
            _environment = environment;
        }

        [HttpPost]
        [Authorize(Roles = "Trainer,Admin")]
        public async Task<IActionResult> CreateProfile([FromBody] TrainerDto dto)
        {
            var trainer = await _trainerService.CreateTrainerProfileAsync(dto);
            return Ok(trainer);
        }

        [HttpPut("{userId}")]
        [Authorize(Roles = "Trainer,Admin")]
        public async Task<IActionResult> UpdateProfile(string userId, [FromBody] TrainerDto dto)
        {
            await _trainerService.UpdateTrainerAsync(userId, dto);
            return Ok(new { message = "Trainer profile synchronized.", data = dto });
        }

        [HttpDelete("{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteTrainer(string userId)
        {
            await _trainerService.DeleteTrainerAsync(userId);
            return Ok(new { userId, message = "Trainer purged from grid." });
        }

        [HttpPut("{userId}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SetStatus(string userId, [FromQuery] bool isActive)
        {
            await _trainerService.SetTrainerStatusAsync(userId, isActive);
            return Ok(new { userId, isActive });
        }

        [HttpGet("available")]
        public async Task<IActionResult> GetAvailableTrainers()
        {
            var trainers = await _trainerService.GetAvailableTrainersAsync();
            return Ok(trainers);
        }

        [HttpGet("{userId}/subscribable")]
        public async Task<IActionResult> IsSubscribable(string userId)
        {
            var result = await _trainerService.IsTrainerSubscribableAsync(userId);
            return Ok(result);
        }

        [HttpPost("upload-photo/{userId}")]
        [Authorize(Roles = "Trainer,Admin")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadPhoto(string userId, [FromForm] FileUploadDto fileDto)
        {
            if (fileDto.Photo == null || fileDto.Photo.Length == 0)
                return BadRequest("No file detected.");

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(fileDto.Photo.FileName)}";
            var uploadsPath = Path.Combine(_environment.WebRootPath, "uploads/profiles");

            if (!Directory.Exists(uploadsPath)) Directory.CreateDirectory(uploadsPath);

            var filePath = Path.Combine(uploadsPath, fileName);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await fileDto.Photo.CopyToAsync(stream);
            }

            var imageUrl = $"/uploads/profiles/{fileName}";
            await _trainerService.UpdateProfileImageAsync(userId, imageUrl);

            return Ok(new { url = imageUrl });
        }

        [HttpGet("{id}/profile")]
        public async Task<IActionResult> GetTrainerProfile(string id)
        {
            var trainerDto = await _trainerService.GetByUserIdAsync(id);
            if (trainerDto == null) return NotFound("Trainer profile not found.");

            return Ok(trainerDto);
        }

        [HttpGet("{trainerId}/clients")]
        [Authorize(Roles = "Trainer,Admin")]
        public async Task<IActionResult> GetTrainerClients(string trainerId)
        { 
            var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (currentUserId != trainerId && !User.IsInRole("Admin"))
            {
                return Forbid();
            }

            var clients = await _trainerService.GetMyClientsAsync(trainerId);
            return Ok(clients);
        }
    }
}