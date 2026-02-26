using Gym_Management_System.Models;
using Gym_Management_System.Repositories;

namespace Gym_Management_System.Services
{
    public class AdminService : IAdminService
    {
        private readonly ITrainerRepo _trainerRepo;
        private readonly IUserRepo _userRepo;
        private readonly IPaymentRepo _paymentRepo;
        private readonly ITrainerSubscriptionRepo _subscriptionRepo;

        public AdminService(
            ITrainerRepo trainerRepo,
            IUserRepo userRepo,
            IPaymentRepo paymentRepo,
            ITrainerSubscriptionRepo subscriptionRepo)
        {
            _trainerRepo = trainerRepo;
            _userRepo = userRepo;
            _paymentRepo = paymentRepo;
            _subscriptionRepo = subscriptionRepo;
        }

        // Approve a trainer
        public async Task ApproveTrainerAsync(string trainerId)
        {
            var trainer = await _trainerRepo.GetByIdAsync(trainerId);
            if (trainer == null)
                throw new InvalidOperationException("Trainer not found");

            trainer.IsActive = true;
            await _trainerRepo.UpdateTrainerAsync(trainer);
        }

        // Get all trainers awaiting approval
        public async Task<List<Trainer>> GetPendingTrainersAsync()
        {
            return (await _trainerRepo.GetAllAsync())
                    .Where(t => !t.IsActive)
                    .ToList();
        }

        // View all payments
        public async Task<List<Payment>> GetAllPaymentsAsync()
        {
            return await _paymentRepo.GetAllAsync();
        }

        // Get all users
        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _userRepo.GetAllAsync();
        }

        // Deactivate a user (can be client, trainer, etc.)
        public async Task DeactivateUserAsync(string userId)
        {
            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null)
                throw new InvalidOperationException("User not found");

            user.IsActive = false;
            await _userRepo.UpdateUserAsync(user);
        }

        // Get all subscriptions
        public async Task<List<TrainerSubscription>> GetAllSubscriptionsAsync()
        {
            return await _subscriptionRepo.GetAllAsync();
        }
    }
}
