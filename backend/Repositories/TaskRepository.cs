using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeOnboarding.API.Repositories
{
    public class TaskRepository : Repository<OnboardingTask>, ITaskRepository
    {
        public TaskRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<OnboardingTask>> GetTasksByEmployeeIdAsync(int employeeId)
        {
            return await _dbSet
                .Include(t => t.Employee)
                .Include(t => t.CreatedBy)
                .Where(t => t.EmployeeId == employeeId)
                .ToListAsync();
        }

        public async Task<IEnumerable<OnboardingTask>> GetTasksByStatusAsync(string status)
        {
            return await _dbSet
                .Include(t => t.Employee)
                .Include(t => t.CreatedBy)
                .Where(t => t.Status == status)
                .ToListAsync();
        }

        public async Task<IEnumerable<OnboardingTask>> GetOverdueTasks()
        {
            return await _dbSet
                .Include(t => t.Employee)
                .Include(t => t.CreatedBy)
                .Where(t => t.DueDate < DateTime.UtcNow && t.Status != "Completed")
                .ToListAsync();
        }

        public override async Task<IEnumerable<OnboardingTask>> GetAllAsync()
        {
            return await _dbSet
                .Include(t => t.Employee)
                .Include(t => t.CreatedBy)
                .ToListAsync();
        }

        public override async Task<OnboardingTask?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(t => t.Employee)
                .Include(t => t.CreatedBy)
                .FirstOrDefaultAsync(t => t.Id == id);
        }
    }
}