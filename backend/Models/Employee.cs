using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeOnboarding.API.Models
{
    public class Employee
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(50)]
        public string FirstName { get; set; } = string.Empty;
        
        [Required, MaxLength(50)]
        public string LastName { get; set; } = string.Empty;
        
        [MaxLength(100)]
        public string? Position { get; set; }
        
        [MaxLength(50)]
        public string? Department { get; set; }
        
        public DateTime JoinDate { get; set; }
        
        public bool HasCompletedOnboarding { get; set; } = false;
        
        public double OnboardingProgress { get; set; } = 0.0;
        
        [MaxLength(20)]
        public string? Phone { get; set; }
        
        [MaxLength(200)]
        public string? Address { get; set; }
        
        [ForeignKey("User")]
        public int UserId { get; set; }
        
        public User User { get; set; } = null!;
        
        // Navigation properties
        public ICollection<OnboardingTask> Tasks { get; set; } = new List<OnboardingTask>();
        public ICollection<Document> Documents { get; set; } = new List<Document>();
        public ProgressTracker? ProgressTracker { get; set; }
        public ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}