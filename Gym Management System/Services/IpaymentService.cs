using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface IPaymentService
    {
        /// <summary>
        /// Creates a Stripe payment session and returns the checkout URL.
        /// </summary>
        /// <param name="trainerUserIdFromReact">Trainer User ID from frontend</param>
        /// <returns>Checkout URL</returns>
        Task<string> CreateStripePaymentAsync(string trainerUserIdFromReact);

        /// <summary>
        /// Marks a payment as succeeded and updates subscription/chatroom.
        /// </summary>
        /// <param name="paymentId">Payment ID</param>
        Task MarkPaymentSucceededAsync(string paymentId);

        /// <summary>
        /// Marks a payment as failed.
        /// </summary>
        /// <param name="paymentId">Payment ID</param>
        Task MarkPaymentFailedAsync(string paymentId);

        /// <summary>
        /// Gets all payments for a given client (with Client -> User included)
        /// </summary>
        /// <param name="clientId">Client ID</param>
        /// <returns>List of payments</returns>
        Task<List<Payment>> GetClientPayments(string clientId);
    }
}
