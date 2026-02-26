using Gym_Management_System.Models;

namespace Gym_Management_System.DTO
{
    public class DietPlanDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public double TargetCalories { get; set; }
        public FitnessGoal GoalType { get; set; }
    }
}
