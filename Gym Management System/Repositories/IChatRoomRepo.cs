using Gym_Management_System.Models;

public interface IChatRoomRepo
{
    Task<ChatRoom> GetByIdAsync(string id);
    Task<List<ChatRoom>> GetAllAsync();
    Task AddAsync(ChatRoom chatRoom);
    Task UpdateAsync(ChatRoom chatRoom);
    Task DeleteByIdAsync(string id);
    Task<List<ChatRoom>> GetRoomsForUserAsync(string userId);
    public Task<ChatRoom> GetByClientAndTrainerAsync(string clientId, string trainerId);

}