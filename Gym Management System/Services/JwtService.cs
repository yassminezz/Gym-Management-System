using Gym_Management_System.Services;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Gym_Management_System.Services
{
    public class JwtService : IJwtService
    {
        private readonly IConfiguration _config;

        public JwtService(IConfiguration config)
        {
            _config = config;
        }

        public string SecretKey => _config["JWT:Key"]
            ?? throw new InvalidOperationException("JWT Key is missing in appsettings.json");

        public string GenerateToken(string userId, string role)
        {
            // Ensure the secret key is valid
            var keyString = SecretKey;
            if (string.IsNullOrEmpty(keyString))
            {
                throw new InvalidOperationException("JWT Secret Key cannot be null or empty.");
            }

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Role, role)
            };

            // Use the key from the config
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // Pull Issuer and Audience from the "JWT" section as well
            var token = new JwtSecurityToken(
                issuer: _config["JWT:Issuer"],
                audience: _config["JWT:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}