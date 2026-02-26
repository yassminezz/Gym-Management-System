using System.ComponentModel.DataAnnotations;

namespace Gym_Management_System.DTO
{
    public class UserDto
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; }

        // Optional fields for Phase 2
        public string? Bio { get; set; }
        public string? Specialization { get; set; }
        public double? HeightCm { get; set; }
        public double? WeightKg { get; set; }
    }
}
