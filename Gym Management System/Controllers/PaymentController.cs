using Gym_Management_System.Models;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Client")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        // Helper to get the current client's User ID
        private string GetClientUserId()
        {
            return HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        // Create a new payment for a trainer
        [HttpPost("{TrainerId}")]
        public async Task<IActionResult> CreatePayment(string TrainerId)
        {
            try
            {
                var checkoutUrl = await _paymentService.CreateStripePaymentAsync(TrainerId);
                return Ok(new { url = checkoutUrl });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // Confirm a payment (Stripe success callback)
        [HttpPut("{PaymentId}")]
        public async Task<IActionResult> ConfirmPayment(string PaymentId)
        {
            try
            {
                await _paymentService.MarkPaymentSucceededAsync(PaymentId);
                return Ok(new { message = "Payment confirmed successfully." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Something went wrong.", detail = ex.Message });
            }
        }

        // Get all payments for the current client
        [HttpGet]
        public async Task<IActionResult> GetClientPayments()
        {
            var clientId = GetClientUserId();
            if (string.IsNullOrEmpty(clientId))
                return Unauthorized("User not authenticated.");

            var payments = await _paymentService.GetClientPayments(clientId);
            return Ok(payments);
        }
    }
}
