using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

namespace Gym_Management_System.Repositories
{
    public class TrainerRepo : ITrainerRepo
    {
        private readonly AppDbContext _context;

        public TrainerRepo(AppDbContext context)
        {
            _context = context;
        }
        public async Task<Trainer?> GetByUserIdAsync(string id)
        {
            var trainer = await _context.Trainers
                .Include(t => t.User)
                .FirstOrDefaultAsync(t => t.UserId == id);

            if (trainer == null || trainer.User == null)
                return null; // Or throw a clearer exception

            return trainer;
        }

        public async Task AddTrainerAsync(Trainer trainer)
        {
            await _context.Trainers.AddAsync(trainer);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteByIdAsync(string id)
        {
            var trainer = await _context.Trainers.FirstOrDefaultAsync(u => u.Id == id);
            if (trainer != null)
            {
                _context.Trainers.Remove(trainer);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<List<Trainer>> GetAllAsync()
        {
            return await _context.Trainers.Include(t => t.User).ToListAsync();
        }

        public async Task<Trainer?> GetByIdAsync(string id)
        {
            return await _context.Trainers.FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task UpdateTrainerAsync(Trainer trainer)
        {
            _context.Trainers.Update(trainer);
            await _context.SaveChangesAsync();
        }

        public async Task<List<Trainer>> GetAvailableTrainersAsync()
        {
            return await _context.Trainers
                .Include(t => t.User)
                .Where(t => t.IsActive && t.IsSubscribable)
                .Distinct() // Prevent duplicate records from appearing
                .ToListAsync();
        }



    }
}
