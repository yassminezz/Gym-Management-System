using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface IUserRepo
    {
        public Task<User> GetByIdAsync(string  id) ;
        public Task<List<User>> GetAllAsync();
        public Task DeleteByIdAsync(string id) ;
        public Task UpdateUserAsync(User user) ;
        public Task AddUserAsync(User user) ;
        public Task<User> GetByEmail(string email);
        Task<User> GetByEmailConfirmationToken(string token);
    }
}
