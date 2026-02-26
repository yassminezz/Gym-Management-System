using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

namespace Gym_Management_System.Repositories
{
    public class PaymentRepo : IPaymentRepo
    {
        private readonly AppDbContext _context;

        public PaymentRepo(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddPaymentAsync(Payment payment)
        {
            _context.Payments.Add(payment);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteByIdAsync(string id)
        {
            if (id == null) return;

            var payment = await _context.Payments.FirstOrDefaultAsync(u => u.Id == id);
            if (payment != null)
            {
                _context.Payments.Remove(payment);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<List<Payment>> GetAllAsync()
        {
            return await _context.Payments.ToListAsync();
        }

        public async Task<Payment> GetByIdAsync(string id)
        {
            return await _context.Payments
                .Include(p => p.Client)
                    .ThenInclude(c => c.user)
                .FirstOrDefaultAsync(p => p.Id.ToString() == id);
        }
        public async Task<List<Payment>> GetClientPaymentByIdAsync(string id)
        {
            return await _context.Payments.Where(p=>p.ClientId==id).ToListAsync();
        }

        public async Task UpdatePaymentAsync(Payment payment)
        {
            _context.Payments.Update(payment);
            await _context.SaveChangesAsync();
        }
        public async Task<List<Payment>> GetClientPaymentsWithUserAsync(string identityUserId)
        {
            return await _context.Payments
                .Include(p => p.Client)
                    .ThenInclude(c => c.user)
                .Include(p => p.Trainer)
                    .ThenInclude(t => t.User)
                // This is the key: Look for the Identity User ID inside the Client profile
                .Where(p => p.Client.UserId == identityUserId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }
    }
}
