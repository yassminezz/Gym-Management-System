using Gym_Management_System.DTO;
using System.Threading.Tasks;

namespace Gym_Management_System.Services
{
    public interface IAuthenticationService
    {
        // Register user and return email confirmation token
        Task<string> RegisterUserAsync(UserDto userDto);

        // Login user and return tokens
        Task<AuthResponseDto> LoginUserAsync(string email, string password);

        // Confirm email using token
        Task<bool> ConfirmEmailWithTokenAsync(string token);

        // Refresh JWT using refresh token
        Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenDto tokenDto);
    }
}
