using System;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Services
{
    public interface IEmailService
    {
        Task SendWelcomeEmailAsync(string email, string fullName, string username);
        Task SendPasswordResetEmailAsync(string email, string fullName, string token);
        Task SendRegistrationRejectionEmailAsync(string email, string fullName, string reason);
        Task SendAccountCredentialsEmailAsync(string email, string firstName, string lastName, string username, string password);
    }
}