using EmployeeOnboarding.API.Models;

namespace EmployeeOnboarding.API.Repositories
{
    public interface IEmployeeRepository : IRepository<Employee>
    {
        Task<Employee?> GetByUserIdAsync(int userId);
        Task<Employee?> GetEmployeeWithDetailsAsync(int id);
        Task UpdateOnboardingProgressAsync(int employeeId);
    }
}