using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using System.Security.Claims;

namespace Gym_Management_System.Services
{
    public class SubscriptionService : ISubscriptionService
    {
        private readonly IHttpContextAccessor _httpContext;
        private readonly ITrainerSubscriptionRepo _repo;
        private readonly ITrainerRepo _trainerRepo;
        private readonly IClientRepo _clientRepo;

        public SubscriptionService(
            IHttpContextAccessor httpContext,
            ITrainerSubscriptionRepo repo,
            ITrainerRepo trainerRepo,
             IClientRepo clientRepo)
        {
            _httpContext = httpContext;
            _repo = repo;
            _trainerRepo = trainerRepo;
            _clientRepo = clientRepo;
        }

        private string GetClientId()
        {
            return _httpContext.HttpContext?.User?
                .FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        public async Task SubscribeToTrainerAsync(string trainerId)
        {
            var identityUserId = GetClientId(); // e.g., "66429..."

            // BRIDGE: Resolve the Client GUID from the User ID
            var client = await _clientRepo.GetByUserIdAsync(identityUserId);
            if (client == null) throw new Exception("Client profile not found");

            // Check if the trainer exists
            var trainer = await _trainerRepo.GetByIdAsync(trainerId);
            if (trainer == null) throw new Exception("Trainer not found");

            // Check for active subscription using the PROFILE ID (client.Id)
            bool alreadySubscribed = await _repo.ExistsActiveSubscriptionAsync(client.Id, trainerId);

            if (alreadySubscribed)
                throw new InvalidOperationException("Already linked to this node.");

            var subscription = new TrainerSubscription
            {
                ClientId = client.Id, // Use the GUID, not the Identity ID
                TrainerId = trainerId,
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddMonths(1),
                IsActive = true,
                SubscriptionStatus = SubscriptionStatus.Active,
            };

            await _repo.AddAsync(subscription);
        }

        public async Task CancelSubscription(string subscriptionId)
        {
            var sub = await _repo.GetByIdAsync(subscriptionId);
            if (sub == null)
                throw new Exception("Subscription not found");

            var clientId = GetClientId();
            if (sub.ClientId != clientId)
                throw new UnauthorizedAccessException("Cannot cancel this subscription");

            sub.IsActive = false;
            sub.SubscriptionStatus = SubscriptionStatus.Cancelled;
            sub.EndDate = DateTime.UtcNow;

            await _repo.UpdateAsync(sub);
        }

        public async Task HandleSubscriptionExpiration(string subscriptionId)
        {
            var sub = await _repo.GetByIdAsync(subscriptionId);
            if (sub == null) return;

            if (sub.EndDate.HasValue && sub.EndDate <= DateTime.UtcNow)
            {
                sub.IsActive = false;
                sub.SubscriptionStatus = SubscriptionStatus.Expired;

                await _repo.UpdateAsync(sub);
            }
        }

        // ---------------- GET CLIENT SUBSCRIPTIONS ----------------
        public async Task<List<TrainerSubscription>> GetClientSubscription(string identityUserId)
        {
            var client = await _clientRepo.GetByUserIdAsync(identityUserId);
            if (client == null) return new List<TrainerSubscription>();

            return await _repo.GetActiveSubscriptionsForClientAsync(client.Id);
        }
        public async Task<List<TrainerSubscription>> GetAll()
        {
            return await _repo.GetAllAsync();
        }

    }
}
