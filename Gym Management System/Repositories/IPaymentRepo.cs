using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface IPaymentRepo
    {
        public Task<Payment> GetByIdAsync(string id);
        public Task<List<Payment>> GetAllAsync();
        public Task DeleteByIdAsync(string id);
        public Task UpdatePaymentAsync(Payment payment);
        public Task AddPaymentAsync(Payment payment);
        public Task<List<Payment>> GetClientPaymentByIdAsync(string id);
        public Task<List<Payment>> GetClientPaymentsWithUserAsync(string clientId);


    }
}
