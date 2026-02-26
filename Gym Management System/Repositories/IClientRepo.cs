using Gym_Management_System.Models;

public interface IClientRepo
{
    Task<Client> GetByIdAsync(string id);
    Task<List<Client>> GetAllAsync();
    Task AddAsync(Client client);
    Task UpdateAsync(Client client);
    Task DeleteByIdAsync(string id);
    public Task<Client> GetByUserIdAsync(string userId);

}