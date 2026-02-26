using Gym_Management_System.Models;

public interface IClientDietPlanRepo
{
    Task<ClientDietPlan> GetByIdAsync(string id);
    Task<List<ClientDietPlan>> GetAllAsync();
    Task<List<ClientDietPlan>> GetActivePlansForClientAsync(string clientId);
    Task AddAsync(ClientDietPlan plan);
    Task UpdateAsync(ClientDietPlan plan);
    Task DeleteByIdAsync(string id);
}