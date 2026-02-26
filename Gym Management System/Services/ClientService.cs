using Gym_Management_System.DTO;
using Gym_Management_System.Models;
using Gym_Management_System.Repositories;

namespace Gym_Management_System.Services
{
    public class ClientService : IClientService
    {
        private readonly IClientRepo _repo;

        public ClientService(IClientRepo repo)
        {
            _repo = repo;
        }

        public async Task<Client?> GetByUserId(string userId)
        {
            return await _repo.GetByUserIdAsync(userId);
        }

        public async Task<Client?> GetById(string id)
        {
            return await _repo.GetByIdAsync(id);
        }

        public async Task<List<Client>> GetAll()
        {
            return await _repo.GetAllAsync();
        }

        public async Task AddClientAsync(string userId, ClientDto clientDto)
        {
            var client = new Client
            {
                UserId = userId, // Linked to the Auth User GUID
                Gender = clientDto.Gender,
                HeightCm = clientDto.HeightCm,
                WeightKg = clientDto.WeightKg,
                DateOfBirth = clientDto.DateOfBirth,
                ActivityLevel = clientDto.ActivityLevel,
                FitnessGoal = clientDto.FitnessGoal
            };

            await _repo.AddAsync(client);
        }

        public async Task UpdateClientAsync(string userId, ClientDto clientDto)
        {
            var existing = await _repo.GetByUserIdAsync(userId);
            if (existing == null) throw new Exception("Neural record not found in grid.");

            // Map DTO values to the existing tracked entity
            existing.Gender = clientDto.Gender;
            existing.HeightCm = clientDto.HeightCm;
            existing.WeightKg = clientDto.WeightKg;
            existing.DateOfBirth = clientDto.DateOfBirth;
            existing.ActivityLevel = clientDto.ActivityLevel;
            existing.FitnessGoal = clientDto.FitnessGoal;

            await _repo.UpdateAsync(existing);
        }

        public async Task DeleteById(string id)
        {
            await _repo.DeleteByIdAsync(id);
        }

        // ================= BIOMETRIC PROTOCOLS =================

        public double CalculateBMI(ClientDto clientDto)
        {
            if (clientDto.HeightCm <= 0) return 0;
            var heightM = clientDto.HeightCm / 100.0;
            return Math.Round(clientDto.WeightKg / (heightM * heightM), 2);
        }

        public double CalculateCaloriesPerDay(ClientDto clientDto)
        {
            var age = DateTime.Today.Year - clientDto.DateOfBirth.Year;
            if (clientDto.DateOfBirth.Date > DateTime.Today.AddYears(-age)) age--;

            // Mifflin-St Jeor Equation
            double bmr = (clientDto.Gender == Gender.Male)
                ? (10 * clientDto.WeightKg) + (6.25 * clientDto.HeightCm) - (5 * age) + 5
                : (10 * clientDto.WeightKg) + (6.25 * clientDto.HeightCm) - (5 * age) - 161;

            double multiplier = clientDto.ActivityLevel switch
            {
                ActivityLevel.Sedentary => 1.2,
                ActivityLevel.Light => 1.375,
                ActivityLevel.Moderate => 1.55,
                ActivityLevel.Active => 1.725,
                ActivityLevel.VeryActive => 1.9,
                _ => 1.2
            };

            var tdee = bmr * multiplier;

            return clientDto.FitnessGoal switch
            {
                FitnessGoal.LoseWeight => tdee - 500,
                FitnessGoal.GainWeight => tdee + 400,
                _ => tdee
            };
        }

        public double CalculateIdealWeight(ClientDto clientDto)
        {
            // Devine Formula
            return clientDto.Gender == Gender.Male
                ? 50 + 0.9 * (clientDto.HeightCm - 152)
                : 45.5 + 0.9 * (clientDto.HeightCm - 152);
        }
    }
}