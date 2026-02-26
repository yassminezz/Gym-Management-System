using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;

namespace Gym_Management_System.Services
{
    public class TrainerService : ITrainerService
    {
        private readonly ITrainerRepo _trainerRepo;
        private readonly IUserRepo _userRepo;
        private readonly ITrainerSubscriptionRepo _subscriptionRepo;
        public TrainerService(ITrainerRepo trainerRepo, IUserRepo userRepo, ITrainerSubscriptionRepo subscriptionRepo)
        {
            _trainerRepo = trainerRepo;
            _userRepo = userRepo;
            _subscriptionRepo = subscriptionRepo;
        }

        public async Task<TrainerDto?> GetByUserIdAsync(string userId)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null) return null;

            return MapToDto(trainer);
        }

        public async Task<TrainerDto?> GetByIdAsync(string id)
        {
            var trainer = await _trainerRepo.GetByIdAsync(id);
            if (trainer == null) return null;
            return MapToDto(trainer);
        }

        public async Task<Trainer> CreateTrainerProfileAsync(TrainerDto dto)
        {
            var user = await _userRepo.GetByIdAsync(dto.UserId);
            if (user == null)
                throw new Exception("User not found");

            var existing = await _trainerRepo.GetByUserIdAsync(dto.UserId);
            if (existing != null)
                throw new Exception("Trainer profile already exists");

            var trainer = new Trainer
            {
                UserId = dto.UserId,
                Bio = dto.Bio,
                MonthlyPrice = dto.Price,
                Specialization = dto.Specialization,
                IsActive = true,
                IsSubscribable = true
            };

            await _trainerRepo.AddTrainerAsync(trainer);
            return trainer;
        }

        public async Task UpdateTrainerAsync(string userId, TrainerDto dto)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null)
                throw new Exception("Trainer record not found");

            // Mapping DTO to existing Database Entity
            trainer.Bio = dto.Bio;
            trainer.MonthlyPrice = dto.Price;
            trainer.Specialization = dto.Specialization;

            await _trainerRepo.UpdateTrainerAsync(trainer);
        }

        public async Task UpdateProfileImageAsync(string userId, string imageUrl)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null) throw new Exception("Trainer not found");

            trainer.ProfileImageUrl = imageUrl;
            await _trainerRepo.UpdateTrainerAsync(trainer);
        }

        public async Task DeleteTrainerAsync(string userId)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null) throw new Exception("Trainer not found");

            await _trainerRepo.DeleteByIdAsync(trainer.Id); // Uses PK for deletion
        }

        public async Task SetTrainerStatusAsync(string userId, bool isActive)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null) throw new Exception("Trainer not found");

            trainer.IsActive = isActive;
            await _trainerRepo.UpdateTrainerAsync(trainer);
        }

        public async Task<List<TrainerDto>> GetAvailableTrainersAsync()
        {
            var trainers = await _trainerRepo.GetAvailableTrainersAsync();
            return trainers.Select(MapToDto).ToList();
        }

        public async Task<bool> IsTrainerSubscribableAsync(string userId)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            return trainer?.IsSubscribable ?? false;
        }

        // Helper method for clean mapping
        private TrainerDto MapToDto(Trainer t) => new TrainerDto
        {
            UserId = t.UserId,
            Name = t.User?.Name,
            Bio = t.Bio,
            Price = t.MonthlyPrice,
            Specialization = t.Specialization,
            ProfileImageUrl = t.ProfileImageUrl
        };



        public async Task<List<Client>> GetMyClientsAsync(string userId)
        {
            var trainer = await _trainerRepo.GetByUserIdAsync(userId);
            if (trainer == null) throw new Exception("Trainer not found");

            // This gets the list of subscriptions
            var subscriptions = await _subscriptionRepo.GetClientsByTrainerIdAsync(trainer.Id);

            // FIX: Extract just the Client from each subscription and return as a new List
            return subscriptions.Select(s => s.Client).ToList();
        }


    }
}