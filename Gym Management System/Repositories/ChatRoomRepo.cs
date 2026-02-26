using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

public class ChatRoomRepo : IChatRoomRepo
{
    private readonly AppDbContext _context;
    public ChatRoomRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(ChatRoom chatRoom)
    {
        _context.ChatRooms.Add(chatRoom);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var room = await _context.ChatRooms.FindAsync(id);
        if (room != null)
        {
            _context.ChatRooms.Remove(room);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<ChatRoom>> GetAllAsync()
    {
        return await _context.ChatRooms
            .Include(r => r.Trainer)
            .Include(r => r.Client)
            .AsNoTracking()
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<ChatRoom> GetByIdAsync(string id)
    {
        return await _context.ChatRooms
            .Include(r => r.Trainer)
            .Include(r => r.Client)
            .FirstOrDefaultAsync(r => r.Id == id);
    }

    public async Task UpdateAsync(ChatRoom chatRoom)
    {
        _context.ChatRooms.Update(chatRoom);
        await _context.SaveChangesAsync();
    }

    public async Task<List<ChatRoom>> GetRoomsForUserAsync(string userId)
    {
        return await _context.ChatRooms
            .Where(r => r.ClientId == userId || r.TrainerId == userId)
            .Include(r => r.Trainer)
            .Include(r => r.Client)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<ChatRoom> GetByClientAndTrainerAsync(string clientId, string trainerId)
    {
        return await _context.ChatRooms
            .Include(r => r.Trainer)
            .Include(r => r.Client)
            .FirstOrDefaultAsync(r =>
                r.TrainerId == trainerId &&
                r.ClientId == clientId);
    }
}
