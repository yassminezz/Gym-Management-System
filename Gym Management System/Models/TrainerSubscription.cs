using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class TrainerSubscription
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string TrainerId { get; set; }
        public string ClientId { get; set; }
        public DateTime StartDate { get; set; } = DateTime.UtcNow;
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; } = false;
        public SubscriptionStatus SubscriptionStatus { get; set; }
        public Trainer Trainer { get; set; }
        public Client Client { get; set; }
    }
}
