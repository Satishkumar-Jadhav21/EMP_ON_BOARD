using EmployeeOnboarding.API.Models;

namespace EmployeeOnboarding.API.Repositories
{
    public interface IProgressTrackerRepository : IRepository<ProgressTracker>
    {
        Task<ProgressTracker?> GetByEmployeeIdAsync(int employeeId);
        Task<bool> UpdateProgressAsync(int employeeId);
        Task<IEnumerable<ProgressTracker>> GetAllWithEmployeeDetailsAsync();
    }
}