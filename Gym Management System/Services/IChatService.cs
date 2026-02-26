using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Microsoft.AspNetCore.Http;

namespace Gym_Management_System.Services
{
    public interface IChatService
    {
      
        Task<string> CreateChatRoomAsync(string trainerId);

        /// </summary>
        Task SendMessageAsync(string roomId, string? message, IFormFile? file);
        public Task<List<ChatRoomSidebarDto>> GetUserChatRoomsAsync(string id);

        Task<List<ChatMessage>> GetChatHistoryAsync(string roomId, int tcount = 50);
    }
}
