using EmployeeOnboarding.API.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Repositories
{
    public interface IRegistrationRepository : IRepository<RegistrationRequest>
    {
        Task<RegistrationRequest?> GetByEmailAsync(string email);
        Task<IEnumerable<RegistrationRequest>> GetPendingAsync();
    }
}