using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Gym_Management_System.Models
{
    public class Trainer
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string UserId { get; set; }
        public string Bio {get; set; }
        public string Specialization { get; set; }
        public int YearsOfExperienc { get; set; }
        public decimal MonthlyPrice { get; set; }
        public bool IsActive { get; set; }
        public bool IsSubscribable { get; set; }
        public string? ProfileImageUrl { get; set; }

        public User User { get; set; }

    }
}
