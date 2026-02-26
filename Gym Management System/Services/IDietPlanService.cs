using Gym_Management_System.DTO;
using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface IDietPlanService
    {
        // Trainer methods
        Task CreateDietPlan(DietPlanDto plan);
        Task CreateDietMeal(DietMealDto mealDto, string planId);
        public Task DeleteDietPlan(string dietPlan);
        public Task UpdateDietPlan(DietPlanDto dto);

        public Task<List<ClientDietPlan>> GetDietPlans(string clientId);
        Task AssignDietPlanToClient(string planId, string clientId);
        Task ActivatePlan(string clientDietPlanId);
        Task DeactivateClientPlans(string clientId);
        public Task AddMealToPlanAsync(string planID, DietMealDto dietMealDto);
         Task<List<DietPlan>> GetAll();


    }
}
