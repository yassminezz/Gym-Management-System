using Gym_Management_System.DTO;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Mvc;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthenticationService _authService;
        private readonly IEmailService _emailService;

        public AuthController(IAuthenticationService authService, IEmailService emailService)
        {
            _authService = authService;
            _emailService = emailService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] UserDto userDto)
        {
            if (!ModelState.IsValid)
            {
                // This will return a JSON object showing EXACTLY which field failed and why
                return BadRequest(ModelState);
            }
            try
            {
                // 1. Register the user and get the URL-safe token
                var token = await _authService.RegisterUserAsync(userDto);

                // 2. Construct the confirmation link
                // Make sure the port (7084) matches your launchSettings.json
                string confirmationLink = $"https://localhost:7084/api/Auth/confirm-email?token={token}";

                // 3. Create a professional HTML body
                string body = $@"
                    <div style='font-family: sans-serif; background: #050505; color: #ffffff; padding: 40px; border-radius: 20px; text-align: center; border: 1px solid #2d7a52;'>
                        <h1 style='color: #2d7a52; font-style: italic; letter-spacing: -2px;'>ELITE.NODES</h1>
                        <p style='color: #888; text-transform: uppercase; font-size: 10px; letter-spacing: 2px;'>Identity Verification Required</p>
                        <div style='margin: 30px 0;'>
                            <p>Greetings, {userDto.Name}. Establish your neural uplink by verifying your email address.</p>
                        </div>
                        <a href='{confirmationLink}' 
                           style='display: inline-block; padding: 15px 30px; background: #2d7a52; color: #000000; text-decoration: none; font-weight: bold; border-radius: 12px; text-transform: uppercase; font-size: 12px;'>
                           Verify Identity
                        </a>
                        <p style='margin-top: 30px; font-size: 10px; color: #444;'>Link expires in 24 hours.</p>
                    </div>";

                // 4. Send the email
                await _emailService.SendEmailAsync(userDto.Email, "UPLINK REQUIRED // Verify Your Account", body);

                return Ok(new { message = "Registration successful. Please check your email for verification." });
            }
            catch (Exception ex)
            {
                // LOG the error to the console for debugging
                Console.WriteLine($"REGISTRATION_CRASH: {ex.Message}");

                // Return the actual message so you can see it in React Network Tab
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpGet("confirm-email")]
        public async Task<IActionResult> ConfirmEmail([FromQuery] string token)
        {
            // Use [FromQuery] to ensure the token is read from the URL correctly
            var result = await _authService.ConfirmEmailWithTokenAsync(token);

            if (!result)
            {
                return BadRequest("The verification link is invalid or has expired.");
            }

            // After confirmation, you can redirect the user to your React login page
            return Redirect("http://localhost:8080/login?verified=true");
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            try
            {
                var response = await _authService.LoginUserAsync(loginDto.Email, loginDto.Password);
                return Ok(response);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }
    }
}