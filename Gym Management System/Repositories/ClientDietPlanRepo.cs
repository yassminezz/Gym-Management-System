using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

public class ClientDietPlanRepo : IClientDietPlanRepo
{
    private readonly AppDbContext _context;
    public ClientDietPlanRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(ClientDietPlan plan)
    {
        _context.ClientDietPlans.Add(plan);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var plan = await _context.ClientDietPlans.FindAsync(id);
        if (plan != null)
        {
            _context.ClientDietPlans.Remove(plan);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<ClientDietPlan>> GetAllAsync() => await _context.ClientDietPlans.ToListAsync();

    public async Task<ClientDietPlan> GetByIdAsync(string id) => await _context.ClientDietPlans.FindAsync(id);

    public async Task<List<ClientDietPlan>> GetActivePlansForClientAsync(string clientId) =>
        await _context.ClientDietPlans
            .Where(p => p.ClientId == clientId&& p.IsActive)
            .ToListAsync();

    public async Task UpdateAsync(ClientDietPlan plan)
    {
        _context.ClientDietPlans.Update(plan);
        await _context.SaveChangesAsync();
    }
}