using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using System;
using System.Security.Claims;

namespace Gym_Management_System.Services
{
    public class DietPlanService:IDietPlanService
    {
        private readonly IDietPlanRepo _dietPlanRepo;
        private readonly IClientDietPlanRepo _clientDietPlanRepo;
        private readonly IDietMealRepo _mealRepo;
        private readonly IClientRepo _clientRepo;
        private readonly IHttpContextAccessor _accessor;

        public DietPlanService(
            IDietPlanRepo dietPlanRepo,
            IClientDietPlanRepo clientDietPlanRepo,
            IDietMealRepo mealRepo,
            IClientRepo clientRepo,
            IHttpContextAccessor accessor)
        {
            _dietPlanRepo = dietPlanRepo;
            _clientDietPlanRepo = clientDietPlanRepo;
            _mealRepo = mealRepo;
            _clientRepo = clientRepo;
            _accessor = accessor;
        }

        // Helper to get current trainer's ID from JWT
        private string GetTrainerId()
        {
            return _accessor.HttpContext.User
                .FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        #region Trainer Methods

        public async Task CreateDietPlan(DietPlanDto plan)
        {
            var trainerId = GetTrainerId();

            var dietPlan = new DietPlan
            {
                TrainerId = trainerId,
                Title = plan.Title,
                Description = plan.Description,
                TargetCalories = plan.TargetCalories,
                GoalType = plan.GoalType,
                CreatedAt = DateTime.UtcNow
            };

            await _dietPlanRepo.AddAsync(dietPlan);
        }

        public async Task CreateDietMeal(DietMealDto mealDto, string planId)
        {
            var meal = new DietMeal
            {
                DietPlanId = planId,
                MealType = mealDto.MealType,
                Calories = mealDto.Calories,
                Description = mealDto.Description
            };

            await _mealRepo.AddAsync(meal);
        }

        #endregion

        #region Assign / Activate Plan to Client

        public async Task AssignDietPlanToClient(string planId, string clientId)
        {
            var plan = await _dietPlanRepo.GetByIdAsync(planId);
            if (plan == null)
                throw new InvalidOperationException("Diet plan not found");

            var client = await _clientRepo.GetByIdAsync(clientId);
            if (client == null)
                throw new InvalidOperationException("Client not found");

            // Ensure plan goal matches client goal
                if (plan.GoalType!= client.FitnessGoal)
                throw new InvalidOperationException("Diet plan goal does not match client’s fitness goal");

            // Prevent overlapping active plans for the same goal
            var activePlans = await _clientDietPlanRepo.GetActivePlansForClientAsync(clientId);
            bool overlap = activePlans.Any(p => p.DietPlan.GoalType == plan.GoalType);
            if (overlap)
                throw new InvalidOperationException("Client already has an active plan for this goal");

            var clientDiet = new ClientDietPlan
            {
                ClientId = clientId,
                PlanId = planId,
                StartDate = DateTime.UtcNow,
                EndDate = DateTime.UtcNow.AddMonths(1),
                IsActive = true
            };

            await _clientDietPlanRepo.AddAsync(clientDiet);
        }

        public async Task ActivatePlan(string clientDietPlanId)
        {
            var clientDietPlan = await _clientDietPlanRepo.GetByIdAsync(clientDietPlanId);
            if (clientDietPlan == null)
                throw new InvalidOperationException("Client diet plan not found");

            clientDietPlan.IsActive = true;
            await _clientDietPlanRepo.UpdateAsync(clientDietPlan);
        }

        public async Task DeactivateClientPlans(string clientId)
        {
            var activePlans = await _clientDietPlanRepo.GetActivePlansForClientAsync(clientId);
            foreach (var plan in activePlans)
            {
                plan.IsActive = false;
                await _clientDietPlanRepo.UpdateAsync(plan);
            }
        }
        public async Task<List<ClientDietPlan>> GetDietPlans(string clientId)
        {
            return await _clientDietPlanRepo.GetActivePlansForClientAsync(clientId);
        }
        public async Task UpdateDietPlan(DietPlanDto dto)
        {
            var dietplan = new DietPlan
            {
                Title = dto.Title,
                Description = dto.Description,
                TargetCalories = dto.TargetCalories,
                GoalType = dto.GoalType,
            };
              await _dietPlanRepo.UpdateAsync(dietplan);
        }
        public async Task DeleteDietPlan(string dietPlan)
        {
            await _dietPlanRepo.DeleteByIdAsync(dietPlan);  
        }
        public async Task AddMealToPlanAsync(string planID ,DietMealDto dietMealDto)
        {
            DietMeal meal = new DietMeal
            {
                DietPlanId = planID,
                MealType=dietMealDto.MealType,
                Calories=dietMealDto.Calories,
                Description=dietMealDto.Description,
            };
            await _mealRepo.AddAsync(meal);
        }
        public async Task<List<DietPlan>> GetAll()
        {
            return await _dietPlanRepo.GetAllAsync();
        }
        #endregion
    }
}
