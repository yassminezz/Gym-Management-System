using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class ClientDietPlan
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string ClientId { get; set; }
        public string PlanId { get; set; }
        public DateTime StartDate { get; set; }= DateTime.UtcNow;
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
        public Client Client { get; set; }
        public DietPlan DietPlan { get; set; }

    }
}
