using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SubscriptionController : ControllerBase
    {
        private readonly ISubscriptionService _subscriptionService;

        public SubscriptionController(ISubscriptionService subscriptionService)
        {
            _subscriptionService = subscriptionService;
        }

        // Client subscribes to a trainer
        [Authorize(Roles = "Client")]
        [HttpPost("{trainerId}")]
        public async Task<IActionResult> Subscribe(string trainerId)
        {
            await _subscriptionService.SubscribeToTrainerAsync(trainerId);
            return Ok("Subscription created successfully.");
        }

        [Authorize(Roles = "Client")]
        [HttpPut("{subscriptionId}/cancel")]
        public async Task<IActionResult> Cancel(string subscriptionId)
        {
            await _subscriptionService.CancelSubscription(subscriptionId);
            return Ok("Subscription cancelled successfully.");
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpGet("client/{clientId}")]
        public async Task<IActionResult> GetClientSubscriptions(string clientId)
        {
            var subscriptions = await _subscriptionService.GetClientSubscription(clientId);
            return Ok(subscriptions);
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("client")]
        public async Task<IActionResult> GetAll()
        {
            var subscriptions = await _subscriptionService.GetAll();
            return Ok(subscriptions);
        }
        [Authorize(Roles = "Client")]
        [HttpGet("my-subscriptions")] // Much cleaner for the frontend
        public async Task<IActionResult> GetMySubscriptions()
        {
            var identityUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(identityUserId)) return Unauthorized();

            var subscriptions = await _subscriptionService.GetClientSubscription(identityUserId);
            return Ok(subscriptions);
        }
    }
}
