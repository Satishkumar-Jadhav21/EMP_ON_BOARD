using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeOnboarding.API.Models
{
    public class ProgressTracker
    {
        [Key]
        public int Id { get; set; }
        
        [ForeignKey("Employee")]
        public int EmployeeId { get; set; }
        
        public Employee Employee { get; set; } = null!;
        
        public int TotalTasks { get; set; } = 0;
        
        public int CompletedTasks { get; set; } = 0;
        
        public int PendingTasks { get; set; } = 0;
        
        public int OverdueTasks { get; set; } = 0;
        
        [Range(0, 100)]
        public int ProgressPercentage { get; set; } = 0;
        
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
        
        public DateTime OnboardingStartDate { get; set; }
        
        public DateTime? OnboardingCompletedDate { get; set; }
        
        public string Status { get; set; } = "In Progress"; // In Progress, Completed, Extended
    }
}