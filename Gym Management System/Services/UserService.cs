using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;

namespace Gym_Management_System.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepo _userRepo;

        public UserService(IUserRepo userRepo)
        {
            _userRepo = userRepo;
        }

        public async Task AddUserAsync(UserDto userDto)
        {
            var user = new User
            {
                Name = userDto.Name,
                Email = userDto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(userDto.Password),
                Role = string.IsNullOrEmpty(userDto.Role) ? "Client" : userDto.Role,
                CreatedAt = DateTime.UtcNow,
                EmailConfirmed = false
            };

            await _userRepo.AddUserAsync(user);
        }

        public async Task UpdateUserAsync(string id, UserDto userDto)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null)
                throw new Exception("User not found");

            user.Name = userDto.Name;
            user.Email = userDto.Email;

            if (!string.IsNullOrEmpty(userDto.Password))
            {
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(userDto.Password);
            }

            if (!string.IsNullOrEmpty(userDto.Role))
            {
                user.Role = userDto.Role;
            }

            await _userRepo.UpdateUserAsync(user);
        }

      
        public async Task DeleteUserAsync(string id)
        {
            await _userRepo.DeleteByIdAsync(id);
        }

        public async Task<User?> GetByIdAsync(string id)
        {
            return await _userRepo.GetByIdAsync(id);
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _userRepo.GetByEmail(email);
        }

        public async Task<List<User>> GetAllAsync()
        {
            return await _userRepo.GetAllAsync();
        }

      
        public async Task<bool> CheckRoleByIdAsync(string userId, string role)
        {
            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null) return false;

            return user.Role == role;
        }

        public async Task<bool> CheckRoleByEmailAsync(string email, string role)
        {
            var user = await _userRepo.GetByEmail(email);
            if (user == null) return false;

            return user.Role == role;
        }
    }
}
