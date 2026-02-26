namespace Gym_Management_System.Models
{
    public class ChatFile
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string ChatRoomId { get; set; }
        public string UploadedByUserId { get; set; }

        public string FileName { get; set; }
        public string FilePath { get; set; }
        public string ContentType { get; set; }
        public long Size { get; set; }

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }

}
