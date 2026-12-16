using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeOnboarding.API.Repositories
{
    public class EmployeeRepository : Repository<Employee>, IEmployeeRepository
    {
        public EmployeeRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<Employee?> GetByUserIdAsync(int userId)
        {
            return await _dbSet.FirstOrDefaultAsync(e => e.UserId == userId);
        }

        public async Task<Employee?> GetEmployeeWithDetailsAsync(int id)
        {
            return await _dbSet
                .Include(e => e.User)
                .Include(e => e.Tasks)
                .Include(e => e.Documents)
                .FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task UpdateOnboardingProgressAsync(int employeeId)
        {
            var employee = await _dbSet
                .Include(e => e.Tasks)
                .FirstOrDefaultAsync(e => e.Id == employeeId);

            if (employee == null || !employee.Tasks.Any())
                return;

            var totalTasks = employee.Tasks.Count;
            var completedTasks = employee.Tasks.Count(t => t.Status == "Completed");
            
            employee.OnboardingProgress = Math.Round((double)completedTasks / totalTasks * 100, 2);
            
            // If all tasks are completed, mark onboarding as complete
            if (completedTasks == totalTasks)
            {
                employee.HasCompletedOnboarding = true;
            }
            
            await SaveChangesAsync();
        }

        public override async Task<IEnumerable<Employee>> GetAllAsync()
        {
            return await _dbSet
                .Include(e => e.User)
                .ToListAsync();
        }
    }
}