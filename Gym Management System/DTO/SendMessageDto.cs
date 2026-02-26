namespace Gym_Management_System.DTO
{
    public class SendMessageDto
    {
        public string RoomId { get; set; }
        public string? Message { get; set; }
        public IFormFile? File { get; set; }
    }


}