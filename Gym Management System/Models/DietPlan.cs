using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class DietPlan
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string TrainerId { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public double TargetCalories { get; set; }
        public FitnessGoal GoalType { get; set; }
        public DateTime CreatedAt { get; set; }
        public Trainer Trainer { get; set; }
    }
}
