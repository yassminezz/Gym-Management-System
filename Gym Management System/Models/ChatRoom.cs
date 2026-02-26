using Gym_Management_System.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class ChatRoom
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    public string TrainerId { get; set; }

    [Required]
    public string ClientId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [ForeignKey(nameof(TrainerId))]
    public User Trainer { get; set; }

    [ForeignKey(nameof(ClientId))]
    public User Client { get; set; }
}
