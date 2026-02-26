using System.Threading.Tasks;

namespace Gym_Management_System.Services
{
    public interface IEmailService
    {
    
        Task SendEmailAsync(string toEmail, string subject, string body);
    }
}
