using Gym_Management_System.Models;

namespace Gym_Management_System.DTO
{
    public class DietMealDto
    {
        public string DietPlanId { get; set; }
        public string MealType { get; set; }
        public double Calories { get; set; }
        public string Description { get; set; }
    }
}
