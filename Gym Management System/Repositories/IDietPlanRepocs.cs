using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface IDietPlanRepo
    {
        Task<DietPlan> GetByIdAsync(string id);
        Task<List<DietPlan>> GetAllAsync();
        Task<List<DietPlan>> GetPlansByTrainerAsync(string trainerId);
        Task AddAsync(DietPlan plan);
        Task UpdateAsync(DietPlan plan);
        Task DeleteByIdAsync(string id);
    }
}
