using Gym_Management_System.DTO;
using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface IUserService
    {
        // CREATE
        Task AddUserAsync(UserDto userDto);

        // UPDATE
        Task UpdateUserAsync(string id, UserDto userDto);

        // DELETE
        Task DeleteUserAsync(string id);

        // READ
        Task<User?> GetByIdAsync(string id);
        Task<User?> GetByEmailAsync(string email);
        Task<List<User>> GetAllAsync();

        // ROLE CHECKS
        Task<bool> CheckRoleByIdAsync(string userId, string role);
        Task<bool> CheckRoleByEmailAsync(string email, string role);
    }
}
