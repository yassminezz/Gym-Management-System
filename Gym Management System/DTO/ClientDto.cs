using Gym_Management_System.Models;

namespace Gym_Management_System.DTO
{
    public class ClientDto
    {
        public Gender Gender { get; set; }
        public double HeightCm { get; set; } = 0;
        public double WeightKg { get; set; } = 0;
        public DateTime DateOfBirth { get; set; }
        public ActivityLevel ActivityLevel { get; set; }
        public FitnessGoal FitnessGoal { get; set; }

    }
}
