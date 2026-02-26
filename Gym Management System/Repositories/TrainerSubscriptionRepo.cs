using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

namespace Gym_Management_System.Repositories
{
    public class TrainerSubscriptionRepo : ITrainerSubscriptionRepo
    {
        private readonly AppDbContext _context;
        public TrainerSubscriptionRepo(AppDbContext context) => _context = context;

        public async Task AddAsync(TrainerSubscription subscription)
        {
            _context.TrainerSubscriptions.Add(subscription);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteByIdAsync(string id)
        {
            var subscription = await _context.TrainerSubscriptions.FindAsync(id);
            if (subscription != null)
            {
                _context.TrainerSubscriptions.Remove(subscription);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<List<TrainerSubscription>> GetAllAsync() => await _context.TrainerSubscriptions.ToListAsync();

        public async Task<TrainerSubscription> GetByIdAsync(string id) => await _context.TrainerSubscriptions.FindAsync(id);

        public async Task<List<TrainerSubscription>> GetActiveSubscriptionsForClientAsync(string clientProfileId)
        {
            return await _context.TrainerSubscriptions
                .Include(s => s.Trainer)
                    .ThenInclude(t => t.User) // Necessary to get the Trainer's name!
                .Where(s => s.ClientId == clientProfileId && s.IsActive)
                .ToListAsync();
        }
        public async Task UpdateAsync(TrainerSubscription subscription)
        {
            _context.TrainerSubscriptions.Update(subscription);
            await _context.SaveChangesAsync();
        }
        public async Task<bool> ExistsActiveSubscriptionAsync(string clientId, string trainerId)
        {
            return await _context.TrainerSubscriptions
                .AnyAsync(s => s.ClientId == clientId &&
                               s.TrainerId == trainerId &&
                               s.IsActive); // Only check active subscriptions
        }
        public async Task<TrainerSubscription> GetSubscriptionForClientAndTrainerAsync(string clientId, string trainerId)
        {
            return _context.TrainerSubscriptions.FirstOrDefault(s => s.TrainerId == trainerId && s.ClientId == clientId);
        }
        public async Task<List<TrainerSubscription>> GetClientsByTrainerIdAsync(string trainerId)
        {
            return await _context.TrainerSubscriptions
                .Include(s => s.Client)
                    .ThenInclude(c => c.user) // To get the Client's name
                .Where(s => s.TrainerId == trainerId && s.IsActive)
                .ToListAsync();
        }
    }
}
