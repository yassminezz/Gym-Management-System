using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using Microsoft.EntityFrameworkCore;

public class DietPlanRepo : IDietPlanRepo
{
    private readonly AppDbContext _context;
    public DietPlanRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(DietPlan plan)
    {
        _context.DietPlans.Add(plan);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var plan = await _context.DietPlans.FindAsync(id);
        if (plan != null)
        {
            _context.DietPlans.Remove(plan);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<DietPlan>> GetAllAsync() => await _context.DietPlans.ToListAsync();

    public async Task<DietPlan> GetByIdAsync(string id) => await _context.DietPlans.FindAsync(id);

    public async Task<List<DietPlan>> GetPlansByTrainerAsync(string trainerId) =>
        await _context.DietPlans.Where(p => p.TrainerId == trainerId).ToListAsync();

    public async Task UpdateAsync(DietPlan plan)
    {
        _context.DietPlans.Update(plan);
        await _context.SaveChangesAsync();
    }
}