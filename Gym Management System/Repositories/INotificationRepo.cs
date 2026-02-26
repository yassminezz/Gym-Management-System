using Gym_Management_System.Models;

public interface INotificationRepo
{
    Task AddAsync(Notification notification);
    Task<List<Notification>> GetForUserAsync(string userId);
    Task MarkAsReadAsync(string notificationId);
}
