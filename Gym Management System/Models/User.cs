using System.ComponentModel.DataAnnotations;

namespace Gym_Management_System.Models
{
    public class User
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        [StringLength(50)]
        public string Name { get; set; }
        [EmailAddress]
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string Role { get; set; } = "Client";
        public bool EmailConfirmed { get; set; }=true;
        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow; // Change from .Now
        // --- Refresh token fields ---
        public string? RefreshToken { get; set; }

        public DateTime? RefreshTokenExpiryTime { get; set; }
        public string? EmailConfirmationToken { get; set; }
        public DateTime? EmailConfirmationTokenExpiry { get; set; }
        public virtual ICollection<TrainerSubscription> Subscriptions { get; set; } = new List<TrainerSubscription>();
        public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
        public ICollection<ChatRoom> TrainerChatRooms { get; set; }
        public ICollection<ChatRoom> ClientChatRooms { get; set; }

    }

}
