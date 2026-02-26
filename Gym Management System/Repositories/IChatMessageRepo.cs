using Gym_Management_System.Models;

public interface IChatMessageRepo
{
    Task<ChatMessage> GetByIdAsync(string id);
    Task<List<ChatMessage>> GetAllAsync();
    Task<List<ChatMessage>> GetMessagesForRoomAsync(string chatRoomId);
    Task AddAsync(ChatMessage message);
    Task UpdateAsync(ChatMessage message);
    Task DeleteByIdAsync(string id);
}
