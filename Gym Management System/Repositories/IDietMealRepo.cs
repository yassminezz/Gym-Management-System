using Gym_Management_System.Models;

namespace Gym_Management_System.Repositories
{
    public interface IDietMealRepo
    {
        Task<DietMeal> GetByIdAsync(string id);
        Task<List<DietMeal>> GetAllAsync();
        Task<List<DietMeal>> GetMealsByPlanAsync(string dietPlanId);
        Task AddAsync(DietMeal meal);
        Task UpdateAsync(DietMeal meal);
        Task DeleteByIdAsync(string id);
    }
}
