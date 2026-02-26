using Gym_Management_System.Models;
using System.Threading.Tasks;

namespace Gym_Management_System.Services
{
    public interface ISubscriptionService
    {
      
      
            Task SubscribeToTrainerAsync(string trainerId);
            Task CancelSubscription(string subscriptionId);
            Task<List<TrainerSubscription>> GetClientSubscription(string clientId);
         Task<List<TrainerSubscription>> GetAll();


        Task HandleSubscriptionExpiration(string subscriptionId);
    }
}
