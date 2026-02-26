using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class Client
    {
        [Key]
        public string Id { get; set; }=  Guid.NewGuid().ToString();
        public string UserId { get; set; }
        public Gender Gender { get; set; }
        public double HeightCm { get; set; } = 0;
        public double WeightKg { get; set; } = 0;
        public DateTime DateOfBirth { get; set; }
        public ActivityLevel ActivityLevel { get; set; }
        public FitnessGoal FitnessGoal { get; set; }
        public string? ProfileImageUrl { get; set; }

        public User user { get; set; }

    }
}
