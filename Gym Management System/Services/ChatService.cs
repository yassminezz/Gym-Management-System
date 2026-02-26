using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Gym_Management_System.Services
{
    public class ChatService : IChatService
    {
        private readonly IChatRoomRepo _chatRoomRepo;
        private readonly IChatMessageRepo _chatMessageRepo;
        private readonly ITrainerSubscriptionRepo _subscriptionRepo;
        private readonly IHttpContextAccessor _accessor;
        private readonly IWebHostEnvironment _env;
        private readonly IClientRepo _clientRepo;
        private readonly ITrainerRepo _trainerRepo;

        public ChatService(
            IChatRoomRepo chatRoomRepo,
            IChatMessageRepo chatMessageRepo,
            ITrainerSubscriptionRepo subscriptionRepo,
            IHttpContextAccessor accessor,
            IWebHostEnvironment env, IClientRepo _clientRepo, ITrainerRepo _trainerRepo)
        {
            _chatRoomRepo = chatRoomRepo;
            _chatMessageRepo = chatMessageRepo;
            _subscriptionRepo = subscriptionRepo;
            _accessor = accessor;
            _env = env;
            this._clientRepo = _clientRepo;
            this._trainerRepo = _trainerRepo;
        }

        private string GetUserId()
        {
            return _accessor.HttpContext?
                .User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? throw new UnauthorizedAccessException("User not authenticated");
        }

        // In ChatService.cs
        public async Task<string> CreateChatRoomAsync(string trainerUserId)
        {
            var clientUserId = GetUserId(); // Get from Token

            // 1. Check if room exists between these two USERS
            var existingRoom = await _chatRoomRepo.GetByClientAndTrainerAsync(clientUserId, trainerUserId);
            if (existingRoom != null) return existingRoom.Id;

            // 2. Create new room using User IDs
            var room = new ChatRoom
            {
                Id = Guid.NewGuid().ToString(),
                ClientId = clientUserId,
                TrainerId = trainerUserId,
                CreatedAt = DateTime.UtcNow
            };

            await _chatRoomRepo.AddAsync(room);
            return room.Id;
        }

        public async Task SendMessageAsync(string roomId, string? message, IFormFile? file)
        {
            // 1. Basic Validation
            if (string.IsNullOrWhiteSpace(message) && file == null)
                throw new InvalidOperationException("Message or file is required");

            var userId = GetUserId(); // This is the Identity User ID (e.g., 66429...)

            // 2. Fetch the Room
            var room = await _chatRoomRepo.GetByIdAsync(roomId);
            if (room == null)
                throw new InvalidOperationException("Chat room not found");

            // 3. Permission Check (Uses User IDs from your new ChatRoom model)
            bool isAllowed = room.ClientId == userId || room.TrainerId == userId;
            if (!isAllowed)
                throw new UnauthorizedAccessException("Not part of this chat");

            // 4. BRIDGE THE IDs: Resolve Profiles for Subscription Check
            // We need the GUIDs from the Client/Trainer tables, not the User table
            var clientProfile = await _clientRepo.GetByUserIdAsync(room.ClientId);
            var trainerProfile = await _trainerRepo.GetByUserIdAsync(room.TrainerId);

            if (clientProfile == null || trainerProfile == null)
                throw new InvalidOperationException("Could not resolve gym profiles for subscription verification.");

            // 5. Subscription Check (Uses the Profile IDs resolved above)
            bool activeSub = await _subscriptionRepo.ExistsActiveSubscriptionAsync(clientProfile.Id, trainerProfile.Id);
            if (!activeSub)
                throw new InvalidOperationException("Subscription expired or inactive.");

            // 6. File Handling logic
            string? filePath = null;
            string? contentType = null;
            long? fileSize = null;

            if (file != null)
            {
                var allowedTypes = new[] { "image/jpeg", "image/png", "video/mp4", "application/pdf" };
                if (!allowedTypes.Contains(file.ContentType))
                    throw new InvalidOperationException("File type not allowed");

                if (file.Length == 0 || file.Length > 50 * 1024 * 1024)
                    throw new InvalidOperationException("Invalid file size");

                var uploads = Path.Combine(_env.WebRootPath, "chat-files");
                if (!Directory.Exists(uploads)) Directory.CreateDirectory(uploads);

                var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                filePath = Path.Combine("chat-files", fileName);
                contentType = file.ContentType;
                fileSize = file.Length;

                using (var stream = new FileStream(Path.Combine(_env.WebRootPath, filePath), FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }
            }

            // 7. Create and Save the Message
            var chatMessage = new ChatMessage
            {
                Id = Guid.NewGuid().ToString(),
                ChatRoomId = roomId,
                SenderUserId = userId, // Links to User.Id
                Message = message?.Trim() ?? "",
                FilePath = filePath,
                ContentType = contentType,
                FileSize = fileSize,
                SentAt = DateTime.UtcNow
            };

            await _chatMessageRepo.AddAsync(chatMessage);
        }

        public async Task<List<ChatMessage>> GetChatHistoryAsync(string roomId, int tcount = 50)
        {
            var userId = GetUserId();
            var room = await _chatRoomRepo.GetByIdAsync(roomId);

            if (room == null)
                throw new InvalidOperationException("Chat room not found");

            if (room.ClientId != userId && room.TrainerId != userId)
                throw new UnauthorizedAccessException("Not allowed");
            return (await _chatMessageRepo.GetAllAsync())
                     .Where(c => c.ChatRoomId == roomId)
                     .OrderByDescending(c => c.SentAt)
                     .Take(50)
                     .OrderBy(c => c.SentAt)
                     .ToList();

        }
        public async Task<List<ChatRoomSidebarDto>> GetUserChatRoomsAsync(string id)
        {
            var rooms = await _chatRoomRepo.GetRoomsForUserAsync(id);

            return rooms.Select(r => new ChatRoomSidebarDto
            {
                Id = r.Id,
                CreatedAt = r.CreatedAt,
                // Since r.Trainer and r.Client are now User objects, we access .Name directly
                OtherPartyName = (r.ClientId == id ? r.Trainer?.Name : r.Client?.Name) ?? "Discreet User",
                LastMessage = "Active Connection"
            }).ToList();
        }
    }

    }
