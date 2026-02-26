using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

public class ClientRepo : IClientRepo
{
    private readonly AppDbContext _context;
    public ClientRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(Client client)
    {
        _context.Clients.Add(client);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var client = await _context.Clients.FindAsync(id);
        if (client != null)
        {
            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<Client>> GetAllAsync() => await _context.Clients.ToListAsync();

    public async Task<Client> GetByIdAsync(string id) => await _context.Clients.FindAsync(id);

    public async Task UpdateAsync(Client client)
    {
        _context.Clients.Update(client);
        await _context.SaveChangesAsync();
    }
    public async Task<Client>  GetByUserIdAsync(string userId)
    {
        return await _context.Clients.Include(c => c.user).FirstOrDefaultAsync(c => c.UserId == userId);
    }
}