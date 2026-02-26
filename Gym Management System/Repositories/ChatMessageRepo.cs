using Gym_Management_System.Data;
using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

public class ChatMessageRepo : IChatMessageRepo
{
    private readonly AppDbContext _context;
    public ChatMessageRepo(AppDbContext context) => _context = context;

    public async Task AddAsync(ChatMessage message)
    {
        _context.ChatMessages.Add(message);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteByIdAsync(string id)
    {
        var msg = await _context.ChatMessages.FindAsync(id);
        if (msg != null)
        {
            _context.ChatMessages.Remove(msg);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<ChatMessage>> GetAllAsync() => await _context.ChatMessages.ToListAsync();

    public async Task<ChatMessage> GetByIdAsync(string id) => await _context.ChatMessages.FindAsync(id);

    public async Task<List<ChatMessage>> GetMessagesForRoomAsync(string chatRoomId) =>
        await _context.ChatMessages
            .Where(m => m.ChatRoomId == chatRoomId)
            .OrderBy(m => m.SentAt)
            .ToListAsync();

    public async Task UpdateAsync(ChatMessage message)
    {
        _context.ChatMessages.Update(message);
        await _context.SaveChangesAsync();
    }
}