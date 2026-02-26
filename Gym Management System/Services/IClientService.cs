using Gym_Management_System.DTO;
using Gym_Management_System.Models;

namespace Gym_Management_System.Services
{
    public interface IClientService
    {
        // Retrieval by Auth UserId (The GUID from your Login/Token)
        Task<Client?> GetByUserId(string userId);

        // Retrieval by Client Primary Key
        Task<Client?> GetById(string id);

        Task<List<Client>> GetAll();

        // Commands
        Task AddClientAsync(string userId, ClientDto clientDto);
        Task UpdateClientAsync(string userId, ClientDto clientDto);
        Task DeleteById(string id);

        // Biometric Logic
        double CalculateBMI(ClientDto clientDto);
        double CalculateCaloriesPerDay(ClientDto clientDto);
        double CalculateIdealWeight(ClientDto clientDto);
    }
}