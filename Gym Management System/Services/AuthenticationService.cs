using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace Gym_Management_System.Services
{
    public class AuthenticationService : IAuthenticationService
    {
        private readonly IUserRepo _userRepo;
        private readonly IJwtService _jwtService;
        private readonly ITrainerRepo _trainerRepo;
        private readonly IClientRepo _clientRepo;
        public AuthenticationService(IUserRepo userRepo, IJwtService jwtService, ITrainerRepo trainerRepo, IClientRepo clientRepo)
        {
            _userRepo = userRepo;
            _jwtService = jwtService;
            _trainerRepo = trainerRepo;
            _clientRepo = clientRepo;
        }

        public async Task<string> RegisterUserAsync(UserDto userDto)
        {
            var existingUser = await _userRepo.GetByEmail(userDto.Email);
            if (existingUser != null) throw new InvalidOperationException("Email already registered");
            var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
                               .Replace("+", "-").Replace("/", "_").Replace("=", "");

            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                Name = userDto.Name,
                Email = userDto.Email,
                Role = string.IsNullOrEmpty(userDto.Role) ? "Client" : userDto.Role,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(userDto.Password),
                EmailConfirmed = false,
                EmailConfirmationToken = token,
                EmailConfirmationTokenExpiry = DateTime.UtcNow.AddHours(24),
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            await _userRepo.AddUserAsync(user);

            if (user.Role == "Trainer")
            {
                await _trainerRepo.AddTrainerAsync(new Trainer
                {
                    UserId = user.Id,
                    // Use the data sent from React Phase 2, or a default to avoid NULL crashes
                    Bio = !string.IsNullOrEmpty(userDto.Bio) ? userDto.Bio : "Professional Trainer Bio Pending.",
                    Specialization = !string.IsNullOrEmpty(userDto.Specialization) ? userDto.Specialization : "General Fitness",
                    YearsOfExperienc = 0,
                    MonthlyPrice = 0,
                    IsActive = true,
                    IsSubscribable = true
                });
            }
            else if (user.Role == "Client")
            {
                await _clientRepo.AddAsync(new Client
                {
                    UserId = user.Id,
                    HeightCm = userDto.HeightCm ?? 0,
                    WeightKg = userDto.WeightKg ?? 0,
                    DateOfBirth = DateTime.UtcNow.AddYears(-20), 
                    Gender = Gender.Other 
                });
            }

            return token;
        }
        public async Task<AuthResponseDto> LoginUserAsync(string email, string password)
        {
            var user = await _userRepo.GetByEmail(email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
                throw new UnauthorizedAccessException("Invalid credentials");

            if (!user.EmailConfirmed)
                throw new UnauthorizedAccessException("Email not confirmed");

            var accessToken = _jwtService.GenerateToken(user.Id, user.Role ?? "Client");
            var refreshToken = GenerateRefreshToken();

            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _userRepo.UpdateUserAsync(user);
            return new AuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                Role = user.Role ?? "Client",
                Name = user.Name,
                UserId = user.Id
            };
        }

        public async Task<bool> ConfirmEmailWithTokenAsync(string token)
        {
            // 1. Debug: See what token actually arrived
            Console.WriteLine($"Confirming token: {token}");

            var user = await _userRepo.GetByEmailConfirmationToken(token);

            if (user == null)
            {
                Console.WriteLine("DEBUG: User not found with this token.");
                return false;
            }

            if (user.EmailConfirmationTokenExpiry.HasValue &&
                user.EmailConfirmationTokenExpiry.Value < DateTime.UtcNow)
            {
                Console.WriteLine($"DEBUG: Token expired at {user.EmailConfirmationTokenExpiry}");
                return false;
            }

            user.EmailConfirmed = true;
            user.EmailConfirmationToken = null;
            user.EmailConfirmationTokenExpiry = null;

            await _userRepo.UpdateUserAsync(user);
            Console.WriteLine($"DEBUG: User {user.Email} successfully confirmed!");

            return true;
        }

        // ----------------- REFRESH TOKEN -----------------
        public async Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenDto tokenDto)
        {
            var principal = GetPrincipalFromExpiredToken(tokenDto.AccessToken);
            var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);

            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null || user.RefreshToken != tokenDto.RefreshToken || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
                throw new UnauthorizedAccessException("Invalid refresh token");

            var newAccessToken = _jwtService.GenerateToken(user.Id, user.Role ?? "Client");
            var newRefreshToken = GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
            await _userRepo.UpdateUserAsync(user);

            return new AuthResponseDto
            {
                AccessToken = newAccessToken,
                RefreshToken = newRefreshToken
            };
        }

        // ----------------- HELPERS -----------------
        private string GenerateRefreshToken() =>
            Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        private ClaimsPrincipal GetPrincipalFromExpiredToken(string token)
        {
            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateAudience = false,
                ValidateIssuer = false,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtService.SecretKey)),
                ValidateLifetime = false
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out var securityToken);

            if (securityToken is not JwtSecurityToken jwtSecurityToken ||
                !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
                throw new SecurityTokenException("Invalid token");

            return principal;
        }
   
    }
}
