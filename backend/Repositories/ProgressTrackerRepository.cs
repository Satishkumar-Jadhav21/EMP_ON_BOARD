using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics;

namespace EmployeeOnboarding.API.Repositories
{
    public class ProgressTrackerRepository : Repository<ProgressTracker>, IProgressTrackerRepository
    {
        // Removed duplicate _context field that was hiding the base class member

        public ProgressTrackerRepository(ApplicationDbContext context) : base(context)
        {
            // Base constructor will set _context
        }

        public async Task<ProgressTracker?> GetByEmployeeIdAsync(int employeeId)
        {
            return await _context.ProgressTrackers
                .Include(p => p.Employee)
                .FirstOrDefaultAsync(p => p.EmployeeId == employeeId);
        }

        public async Task<IEnumerable<ProgressTracker>> GetAllWithEmployeeDetailsAsync()
        {
            return await _context.ProgressTrackers
                .Include(p => p.Employee)
                .ThenInclude(e => e.User)
                .ToListAsync();
        }

        public async Task<bool> UpdateProgressAsync(int employeeId)
        {
            var stopwatch = Stopwatch.StartNew();
            
            try
            {
                var tracker = await _context.ProgressTrackers
                    .FirstOrDefaultAsync(p => p.EmployeeId == employeeId);

                if (tracker == null)
                {
                    var employeeRecord = await _context.Employees.FindAsync(employeeId);
                    if (employeeRecord == null) return false;

                    tracker = new ProgressTracker
                    {
                        EmployeeId = employeeId,
                        OnboardingStartDate = employeeRecord.JoinDate,
                        LastUpdated = DateTime.UtcNow
                    };
                    
                    _context.ProgressTrackers.Add(tracker);
                }

                // Get task statistics
                var taskCounts = await _context.Tasks
                    .Where(t => t.EmployeeId == employeeId)
                    .GroupBy(t => 1)
                    .Select(g => new 
                    {
                        TotalCount = g.Count(),
                        CompletedCount = g.Count(t => t.Status == "Completed"),
                        PendingCount = g.Count(t => t.Status == "Pending" || t.Status == "In Progress"),
                        OverdueCount = g.Count(t => t.DueDate < DateTime.UtcNow && t.Status != "Completed")
                    })
                    .FirstOrDefaultAsync();

                // Get document statistics
                var documentCounts = await _context.Documents
                    .Where(d => d.EmployeeId == employeeId)
                    .GroupBy(d => 1)
                    .Select(g => new
                    {
                        TotalCount = g.Count(),
                        VerifiedCount = g.Count(d => d.Status == "Verified"),
                        PendingCount = g.Count(d => d.Status == "Pending" || d.Status == "Submitted")
                    })
                    .FirstOrDefaultAsync();

                // Calculate combined progress
                int totalTasks = (taskCounts?.TotalCount ?? 0);
                int totalDocuments = (documentCounts?.TotalCount ?? 0);
                int completedTasks = (taskCounts?.CompletedCount ?? 0);
                int verifiedDocuments = (documentCounts?.VerifiedCount ?? 0);

                // Calculate overall progress percentage with weighted components
                if (totalTasks > 0 || totalDocuments > 0)
                {
                    // Set weights for each component of onboarding - same weights used in frontend
                    const double taskWeight = 0.4;      // 40% for tasks
                    const double documentWeight = 0.3;  // 30% for documents
                    const double trainingWeight = 0.3;  // 30% for training

                    double taskProgress = totalTasks > 0 ? ((double)completedTasks / totalTasks) * 100 : 0;
                    double documentProgress = totalDocuments > 0 ? ((double)verifiedDocuments / totalDocuments) * 100 : 0;
                    
                    // For training, we assume 100% completion as we don't track it directly in the backend
                    // This ensures the weights are properly applied without reducing the overall percentage
                    double trainingProgress = 100;

                    // Apply weighted calculation to match frontend calculation
                    tracker.ProgressPercentage = (int)Math.Round(
                        (taskProgress * taskWeight) + 
                        (documentProgress * documentWeight) + 
                        (trainingProgress * trainingWeight)
                    );
                }
                else
                {
                    tracker.ProgressPercentage = 0;
                }

                // Reset task-specific and document-specific fields to zero since we're using a single unified progress
                tracker.TotalTasks = 0;
                tracker.CompletedTasks = 0;
                tracker.PendingTasks = 0;
                tracker.OverdueTasks = 0;

                // Update status based on progress
                if (tracker.ProgressPercentage == 100)
                {
                    var employeeToUpdate = await _context.Employees
                        .Where(e => e.Id == employeeId && !e.HasCompletedOnboarding)
                        .FirstOrDefaultAsync();
                        
                    if (employeeToUpdate != null)
                    {
                        employeeToUpdate.OnboardingProgress = 100.0;
                        employeeToUpdate.HasCompletedOnboarding = true;
                        tracker.Status = "Completed";
                        tracker.OnboardingCompletedDate = DateTime.UtcNow;
                    }
                }
                else if (tracker.ProgressPercentage > 0)
                {
                    tracker.Status = "In Progress";
                    await _context.Database.ExecuteSqlRawAsync(
                        "UPDATE Employees SET OnboardingProgress = {0} WHERE Id = {1}",
                        (double)tracker.ProgressPercentage,
                        employeeId);
                }
                else
                {
                    tracker.Status = "Not Started";
                }

                tracker.LastUpdated = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                
                return true;
            }
            catch (Exception) 
            {
                throw;
            }
            finally
            {
                stopwatch.Stop();
                Debug.WriteLine($"Progress tracker update for employee {employeeId} took {stopwatch.ElapsedMilliseconds}ms");
            }
        }
    }
}