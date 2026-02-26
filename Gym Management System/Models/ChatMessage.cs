using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class ChatMessage
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [ForeignKey("ChatRoom")]
        public string ChatRoomId { get; set; }
        public string SenderUserId { get; set; }
        public string Message { get; set; }
        public string? FilePath { get; set; } // optional
        public string? ContentType { get; set; } // optional
        public long? FileSize { get; set; } // optional
        public DateTime SentAt { get; set; }
        public User User { get; set; }
        public ChatRoom ChatRoom { get; set; }
    }
}
