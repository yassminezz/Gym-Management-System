using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface ITrainerSubscriptionRepo
    {
        Task<TrainerSubscription> GetByIdAsync(string id);
        Task<List<TrainerSubscription>> GetAllAsync();
        Task<List<TrainerSubscription>> GetActiveSubscriptionsForClientAsync(string clientId);
        Task AddAsync(TrainerSubscription subscription);
        Task UpdateAsync(TrainerSubscription subscription);
        Task DeleteByIdAsync(string id);
        public Task<bool> ExistsActiveSubscriptionAsync(string clientId, string trainerId);
        public Task<TrainerSubscription> GetSubscriptionForClientAndTrainerAsync(string clientId, string trainerId);

        public Task<List<TrainerSubscription>> GetClientsByTrainerIdAsync(string trainerId);

    }
}
