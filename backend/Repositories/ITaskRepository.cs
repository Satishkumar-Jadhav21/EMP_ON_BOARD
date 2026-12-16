using EmployeeOnboarding.API.Models;

namespace EmployeeOnboarding.API.Repositories
{
    public interface ITaskRepository : IRepository<OnboardingTask>
    {
        Task<IEnumerable<OnboardingTask>> GetTasksByEmployeeIdAsync(int employeeId);
        Task<IEnumerable<OnboardingTask>> GetTasksByStatusAsync(string status);
        Task<IEnumerable<OnboardingTask>> GetOverdueTasks();
    }
}