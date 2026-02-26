namespace Gym_Management_System.DTO
{
    public class TrainerDto
    {
        public string UserId { get; set; }
        public string Name { get; set; }
        public string Bio { get; set; }
        public decimal Price { get; set; }
        public string? ProfileImageUrl { get; set; }

        public string Specialization { get; set; }
    }
}
