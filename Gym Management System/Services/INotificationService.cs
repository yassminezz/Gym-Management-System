namespace Gym_Management_System.Services
{
    public interface INotificationService
    {
        Task NotifyNewMessageAsync(string receiverId, string senderName);
        Task NotifySubscriptionExpiredAsync(string clientId, string trainerId);
        Task NotifyPaymentSuccessAsync(string clientId, string trainerId, double amount);
        Task NotifyFileUploadedAsync(string receiverId, string fileName);
    }

}
