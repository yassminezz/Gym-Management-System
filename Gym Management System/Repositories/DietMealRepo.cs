using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using Microsoft.EntityFrameworkCore;

public class DietMealRepo : IDietMealRepo
{
    private readonly AppDbContext _context;
    public DietMealRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(DietMeal meal)
    {
        _context.DietMeals.Add(meal);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var meal = await _context.DietMeals.FindAsync(id);
        if (meal != null)
        {
            _context.DietMeals.Remove(meal);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<DietMeal>> GetAllAsync() => await _context.DietMeals.ToListAsync();

    public async Task<DietMeal> GetByIdAsync(string id) => await _context.DietMeals.FindAsync(id);

    public async Task<List<DietMeal>> GetMealsByPlanAsync(string dietPlanId) =>
        await _context.DietMeals.Where(m => m.DietPlanId == dietPlanId).ToListAsync();

    public async Task UpdateAsync(DietMeal meal)
    {
        _context.DietMeals.Update(meal);
        await _context.SaveChangesAsync();
    }
}