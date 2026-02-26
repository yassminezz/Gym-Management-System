using Gym_Management_System.DTO;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Gym_Management_System.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Requires JWT
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chatService;
        private readonly IHttpContextAccessor httpContextAccessor;
       
        public ChatController(IChatService chatService,IHttpContextAccessor httpContextAccessor)
        {
            _chatService = chatService;
            this.httpContextAccessor = httpContextAccessor;
        }

        private string GetUserId()
        {
            // Added a null check just in case
            return httpContextAccessor.HttpContext?.User?
                   .FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        [HttpPost("create-room")]
        public async Task<IActionResult> CreateRoom([FromQuery] string trainerId)
        {
            var roomId = await _chatService.CreateChatRoomAsync(trainerId);
            return Ok(new { RoomId = roomId });
        }


        [HttpPost("send-message")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> SendMessage([FromForm] SendMessageDto dto)
        {
            await _chatService.SendMessageAsync(dto.RoomId, dto.Message, dto.File);
            return Ok("Message sent successfully");
        }

        [HttpGet("my-rooms")] // Removed the ({id}) part
        public async Task<IActionResult> GetMyRooms()
        {
            // Use your private helper to get the ID from the JWT Token automatically
            var id = GetUserId();

            if (string.IsNullOrEmpty(id))
                return Unauthorized("User identity not found in token.");

            var rooms = await _chatService.GetUserChatRoomsAsync(id);
            return Ok(rooms);
        }
        [HttpGet("history")]
        public async Task<IActionResult> GetHistory(
            [FromQuery] string roomId,
            [FromQuery] int count = 50)
        {
            var messages = await _chatService.GetChatHistoryAsync(roomId, count);
            return Ok(messages);
        }
    }
}

