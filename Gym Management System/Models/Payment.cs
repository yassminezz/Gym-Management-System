using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class Payment
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ClientId { get; set; }
        [Required]
        public string TrainerId { get; set; }
        public double Amount { get; set; }
        public string Currency {  get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public Client Client { get; set; }
        public Trainer Trainer { get; set; }

    }
}
