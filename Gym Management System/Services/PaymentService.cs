using Gym_Management_System.Models;
using Gym_Management_System.Repositories;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Stripe.Checkout;

namespace Gym_Management_System.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly IPaymentRepo _paymentRepo;
        private readonly ITrainerRepo _trainerRepo;
        private readonly ITrainerSubscriptionRepo _subscriptionRepo;
        private readonly IChatRoomRepo _chatRoomRepo;
        private readonly IHttpContextAccessor _httpContext;
        private readonly IClientRepo _clientRepo;

        public PaymentService(
            IPaymentRepo paymentRepo,
            ITrainerRepo trainerRepo,
            IClientRepo clientRepo,
            ITrainerSubscriptionRepo subscriptionRepo,
            IHttpContextAccessor httpContext,
            IChatRoomRepo chatRoomRepo)
        {
            _paymentRepo = paymentRepo;
            _trainerRepo = trainerRepo;
            _clientRepo = clientRepo;
            _subscriptionRepo = subscriptionRepo;
            _httpContext = httpContext;
            _chatRoomRepo = chatRoomRepo;
        }

        private string GetClientUserId()
        {
            return _httpContext.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        /// <summary>
        /// Creates a Stripe payment session and returns the checkout URL.
        /// </summary>
        public async Task<string> CreateStripePaymentAsync(string trainerUserIdFromReact)
        {
            var identityUserId = GetClientUserId();
            if (identityUserId == null)
                throw new UnauthorizedAccessException("Session expired.");

            var client = await _clientRepo.GetByUserIdAsync(identityUserId);
            if (client == null || client.user == null)
                throw new InvalidOperationException("User profile is not registered as a Client.");

            var trainer = await _trainerRepo.GetByUserIdAsync(trainerUserIdFromReact);
            if (trainer == null || trainer.User == null)
                throw new InvalidOperationException("Trainer record not found.");

            var amount = trainer.MonthlyPrice;
            if (amount <= 0)
                throw new InvalidOperationException("Trainer price protocol is invalid.");

            // Create Payment record
            var payment = new Payment
            {
                Id = Guid.NewGuid().ToString(),
                ClientId = client.Id,
                TrainerId = trainer.Id,
                Amount = (double)amount,
                Currency = "usd",
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            await _paymentRepo.AddPaymentAsync(payment);

            // Stripe session
            var options = new SessionCreateOptions
            {
                PaymentMethodTypes = new List<string> { "card" },
                LineItems = new List<SessionLineItemOptions>
                {
                    new SessionLineItemOptions
                    {
                        PriceData = new SessionLineItemPriceDataOptions
                        {
                            UnitAmount = (long)(amount * 100),
                            Currency = "usd",
                            ProductData = new SessionLineItemPriceDataProductDataOptions
                            {
                                Name = $"GYMFLOW // PRO_MENTORSHIP: {trainer.User.Name ?? "Elite Trainer"}",
                                Description = "Monthly tactical training and nutritional oversight."
                            }
                        },
                        Quantity = 1
                    }
                },
                Mode = "payment",
                SuccessUrl = $"http://localhost:8080/payment-success?paymentId={payment.Id}",
                CancelUrl = "http://localhost:8080/trainer-list",
                Metadata = new Dictionary<string, string>
                {
                    { "PaymentId", payment.Id },
                    { "TrainerId", trainer.Id },
                    { "ClientId", client.Id }
                }
            };

            var service = new SessionService();
            var session = await service.CreateAsync(options);

            return session.Url;
        }

        public async Task MarkPaymentSucceededAsync(string paymentId)
        {
            // 1. Fetch Payment
            var payment = await _paymentRepo.GetByIdAsync(paymentId);
            if (payment == null) throw new InvalidOperationException("Payment record not found.");

            // 2. Mark Succeeded
            payment.Status = "Succeeded";
            await _paymentRepo.UpdatePaymentAsync(payment);

            // 3. Resolve Profiles WITH User Data Included
            // We need the .user / .User objects to get the UserIds for the ChatRoom
            var clientProfile = await _clientRepo.GetByUserIdAsync(payment.ClientId)
                                ?? await _clientRepo.GetByIdAsync(payment.ClientId);

            var trainerProfile = await _trainerRepo.GetByUserIdAsync(payment.TrainerId)
                                 ?? await _trainerRepo.GetByIdAsync(payment.TrainerId);

            if (clientProfile == null || trainerProfile == null)
            {
                // This log will tell you exactly which one is missing in your console
                throw new Exception($"Profile Resolution Failed. Client: {payment.ClientId} (Found: {clientProfile != null}), Trainer: {payment.TrainerId} (Found: {trainerProfile != null})");
            }

            // 4. Update/Create Subscription
            var subscription = await _subscriptionRepo.GetSubscriptionForClientAndTrainerAsync(clientProfile.Id, trainerProfile.Id);
            if (subscription != null)
            {
                subscription.IsActive = true;
                subscription.SubscriptionStatus = SubscriptionStatus.Active;
                subscription.EndDate = DateTime.UtcNow.AddMonths(1);
                await _subscriptionRepo.UpdateAsync(subscription);
            }
            else
            {
                await _subscriptionRepo.AddAsync(new TrainerSubscription
                {
                    ClientId = clientProfile.Id,
                    TrainerId = trainerProfile.Id,
                    IsActive = true,
                    SubscriptionStatus = SubscriptionStatus.Active,
                    StartDate = DateTime.UtcNow,
                    EndDate = DateTime.UtcNow.AddMonths(1)
                });
            }

            // 5. Create Chat Room using User IDs
            // Check if a room exists between these two USERS
            var existingRoom = await _chatRoomRepo.GetByClientAndTrainerAsync(clientProfile.UserId, trainerProfile.UserId);

            if (existingRoom == null)
            {
                await _chatRoomRepo.AddAsync(new ChatRoom
                {
                    Id = Guid.NewGuid().ToString(),
                    ClientId = clientProfile.UserId,   // The User's ID
                    TrainerId = trainerProfile.UserId, // The User's ID
                    CreatedAt = DateTime.UtcNow
                });
            }
        }
        public async Task MarkPaymentFailedAsync(string paymentId)
        {
            var payment = await _paymentRepo.GetByIdAsync(paymentId);
            if (payment == null) return;

            payment.Status = "Failed";
            await _paymentRepo.UpdatePaymentAsync(payment);
        }

        /// <summary>
        /// Gets all payments for a given client (includes Client -> User)
        /// </summary>
        public async Task<List<Payment>> GetClientPayments(string clientId)
        {
            return await _paymentRepo.GetClientPaymentsWithUserAsync(clientId);
        }
    }
}
