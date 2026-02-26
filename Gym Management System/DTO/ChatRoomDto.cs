using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.DTO
{
    public class ChatRoomDto
    {
        public string TrainerId { get; set; }
        public string ClientId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
