using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeOnboarding.API.Models
{
    public class OnboardingTask
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(100)]
        public string Title { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        [Required]
        public string Category { get; set; } = "General"; // General, Documentation, Training, IT Setup, etc.
        
        public int Priority { get; set; } = 1; // 1-5 where 5 is highest
        
        public DateTime DueDate { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public string Status { get; set; } = "Pending"; // Pending, In Progress, Completed, Overdue
        
        public DateTime? CompletedAt { get; set; }
        
        [ForeignKey("Employee")]
        public int EmployeeId { get; set; }
        
        public Employee Employee { get; set; } = null!;
        
        [ForeignKey("CreatedBy")]
        public int CreatedById { get; set; }
        
        [ForeignKey("CreatedById")]
        public User CreatedBy { get; set; } = null!;
    }
}