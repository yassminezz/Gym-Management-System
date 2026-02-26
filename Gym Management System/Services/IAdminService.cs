using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface IAdminService
    {
        Task ApproveTrainerAsync(string trainerId);
        Task<List<Trainer>> GetPendingTrainersAsync();
        Task<List<Payment>> GetAllPaymentsAsync();
        Task<List<User>> GetAllUsersAsync();
        Task DeactivateUserAsync(string userId);
        Task<List<TrainerSubscription>> GetAllSubscriptionsAsync();
    }

}
