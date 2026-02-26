using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class DietMeal
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string DietPlanId { get; set; }
        public string MealType { get; set; }
        public double Calories  { get; set; }
        public string Description { get; set; }
        public DietPlan DietPlan { get; set; }

    }
}
