using System;

namespace Gym_Management_System.Services
{
    public interface IJwtService
    {
        string SecretKey { get; }
        string GenerateToken(string userId, string role);
    }
}
