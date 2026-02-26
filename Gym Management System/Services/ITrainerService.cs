using Gym_Management_System.DTO;
using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface ITrainerService
    {
        Task<TrainerDto?> GetByUserIdAsync(string userId);
        Task<Trainer> CreateTrainerProfileAsync(TrainerDto dto);
        Task UpdateTrainerAsync(string userId, TrainerDto dto);
        Task UpdateProfileImageAsync(string userId, string imageUrl);
        Task DeleteTrainerAsync(string userId);
        Task SetTrainerStatusAsync(string userId, bool isActive);
        Task<List<TrainerDto>> GetAvailableTrainersAsync();
        Task<bool> IsTrainerSubscribableAsync(string userId);

        public Task<List<Client>> GetMyClientsAsync(string userId);
        Task<TrainerDto?> GetByIdAsync(string id);
    }
}