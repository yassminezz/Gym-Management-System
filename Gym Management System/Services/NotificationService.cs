using Gym_Management_System.Models;
using Gym_Management_System.Repositories;

namespace Gym_Management_System.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepo _repo;

        public NotificationService(INotificationRepo repo)
        {
            _repo = repo;
        }

        // =========================
        // New Message Notification
        // =========================
        public async Task NotifyNewMessageAsync(string receiverId, string senderName)
        {
            var notification = new Notification
            {
                UserId = receiverId,
                Title = "New Message",
                Message = $"You received a new message from {senderName}"
            };

            await _repo.AddAsync(notification);
        }

        // =========================
        // Subscription Expired
        // =========================
        public async Task NotifySubscriptionExpiredAsync(string clientId, string trainerId)
        {
            await _repo.AddAsync(new Notification
            {
                UserId = clientId,
                Title = "Subscription Expired",
                Message = "Your subscription has expired"
            });

            await _repo.AddAsync(new Notification
            {
                UserId = trainerId,
                Title = "Subscription Ended",
                Message = "A client subscription has ended"
            });
        }

        // =========================
        // Payment Success
        // =========================
        public async Task NotifyPaymentSuccessAsync(string clientId, string trainerId, double amount)
        {
            await _repo.AddAsync(new Notification
            {
                UserId = clientId,
                Title = "Payment Successful",
                Message = $"Payment of ${amount} was successful"
            });

            await _repo.AddAsync(new Notification
            {
                UserId = trainerId,
                Title = "New Payment",
                Message = $"You received a payment of ${amount}"
            });
        }

        // =========================
        // File Upload Notification
        // =========================
        public async Task NotifyFileUploadedAsync(string receiverId, string fileName)
        {
            var notification = new Notification
            {
                UserId = receiverId,
                Title = "New File Uploaded",
                Message = $"A file was shared with you: {fileName}"
            };

            await _repo.AddAsync(notification);
        }
    }
}
