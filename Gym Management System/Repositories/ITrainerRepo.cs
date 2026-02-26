using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface ITrainerRepo
    {
        public Task<Trainer> GetByIdAsync(string id);
        public Task<List<Trainer>> GetAllAsync();
        public Task DeleteByIdAsync(string id);
        public Task UpdateTrainerAsync(Trainer trainer);
        public Task<List<Trainer>> GetAvailableTrainersAsync();
        public Task<Trainer> GetByUserIdAsync(string id);

        public Task AddTrainerAsync(Trainer trainer);
    }
}
