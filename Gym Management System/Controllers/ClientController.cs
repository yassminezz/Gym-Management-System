using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ClientController : ControllerBase
    {
        private readonly IClientService _clientService;
        private readonly ISubscriptionService _subscriptionService;
        private readonly IDietPlanService _dietPlanService;
        private readonly IPaymentService _paymentService;
        private readonly IWebHostEnvironment _environment;

        public ClientController(
            IClientService clientService,
            ISubscriptionService subscriptionService,
            IDietPlanService dietPlanService,
            IPaymentService paymentService,
            IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _subscriptionService = subscriptionService;
            _dietPlanService = dietPlanService;
            _paymentService = paymentService;
            _environment = environment;
        }

        // --- BASIC PROFILE ---
        [HttpGet("{id}")]
        public async Task<IActionResult> GetClient(string id)
        {
            var client = await _clientService.GetByUserId(id);
            if (client == null) return NotFound("Client record not found for this User GUID.");
            return Ok(client);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateClient(string id, [FromBody] ClientDto clientDto)
        {
            // We verify the client exists first
            var existing = await _clientService.GetByUserId(id);
            if (existing == null) return NotFound("Cannot update: Client record does not exist.");

            // FIX: Pass the clientDto directly to the service. 
            // The service handles the internal mapping to the database model.
            await _clientService.UpdateClientAsync(id, clientDto);

            return Ok(new { message = "Biometrics updated.", data = clientDto });
        }

        [HttpGet("{id}/profile")]
        public async Task<IActionResult> GetHealthProfile(string id)
        {
            var client = await _clientService.GetByUserId(id);
            if (client == null) return NotFound();

            var dto = new ClientDto
            {
                Gender = client.Gender,
                HeightCm = client.HeightCm,
                WeightKg = client.WeightKg,
                DateOfBirth = client.DateOfBirth,
                ActivityLevel = client.ActivityLevel,
                FitnessGoal = client.FitnessGoal
            };

            var profile = new HealthProfileDto
            {
                Bmi = _clientService.CalculateBMI(dto),
                DailyCalories = Math.Round(_clientService.CalculateCaloriesPerDay(dto), 0),
                IdealWeight = Math.Round(_clientService.CalculateIdealWeight(dto), 1),
                Status = _clientService.CalculateBMI(dto) switch
                {
                    < 18.5 => "Underweight",
                    < 25.0 => "Optimal",
                    < 30.0 => "Overweight",
                    _ => "Warning: Obese"
                }
            };
            return Ok(profile);
        }

        [HttpGet("{id}/subscription")]
        public async Task<IActionResult> GetSubscription(string id) => Ok(await _subscriptionService.GetClientSubscription(id));

        [HttpGet("{id}/dietPlan")]
        public async Task<IActionResult> GetDietPlans(string id) => Ok(await _dietPlanService.GetDietPlans(id));

        [HttpGet("{id}/payments")]
        public async Task<IActionResult> GetClientPayments(string id) => Ok(await _paymentService.GetClientPayments(id));

        [HttpPost("upload-photo/{userId}")]
        [Authorize(Roles = "Client,Admin")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadPhoto(string userId, [FromForm] FileUploadDto fileDto)
        {
            if (fileDto.Photo == null || fileDto.Photo.Length == 0) return BadRequest("No file detected.");

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(fileDto.Photo.FileName)}";
            var uploadsPath = Path.Combine(_environment.WebRootPath, "uploads/profiles");

            if (!Directory.Exists(uploadsPath)) Directory.CreateDirectory(uploadsPath);

            var filePath = Path.Combine(uploadsPath, fileName);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await fileDto.Photo.CopyToAsync(stream);
            }

            var imageUrl = $"/uploads/profiles/{fileName}";

            var client = await _clientService.GetByUserId(userId);
            if (client != null)
            {
                client.ProfileImageUrl = imageUrl;

                var dto = new ClientDto
                {
                    Gender = client.Gender,
                    HeightCm = client.HeightCm,
                    WeightKg = client.WeightKg,
                    DateOfBirth = client.DateOfBirth,
                    ActivityLevel = client.ActivityLevel,
                    FitnessGoal = client.FitnessGoal
                };
                await _clientService.UpdateClientAsync(userId, dto);
            }

            return Ok(new { url = imageUrl });
        }
    }
}