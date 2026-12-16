using System.ComponentModel.DataAnnotations;

namespace EmployeeOnboarding.API.Models
{
    public class RegistrationRequest
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(50)]
        public string Username { get; set; } = string.Empty;
        
        [Required, MaxLength(100)]
        public string Email { get; set; } = string.Empty;
        
        [Required, MaxLength(50)]
        public string FirstName { get; set; } = string.Empty;
        
        [Required, MaxLength(50)]
        public string LastName { get; set; } = string.Empty;
        
        [MaxLength(100)]
        public string? Position { get; set; }
        
        [MaxLength(50)]
        public string? Department { get; set; }
        
        public DateTime RequestDate { get; set; } = DateTime.UtcNow;
        
        public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected
        
        public string? RejectionReason { get; set; }
        
        public DateTime? ApprovedDate { get; set; }
        
        public DateTime? RejectedDate { get; set; }
        
        [Required]
        public string TempPassword { get; set; } = Guid.NewGuid().ToString().Substring(0, 8); // Generate temporary password
        
        // HR user who approved/rejected the request
        public int? ProcessedById { get; set; }
        
        // Created User ID after approval
        public int? CreatedUserId { get; set; }

        // Resume data
        public string? ResumeFileName { get; set; }
        
        public string? ResumeFileType { get; set; }
        
        public long? ResumeFileSize { get; set; }
        
        public byte[]? ResumeData { get; set; }
        
        // ATS Score (0-100)
        public int? ATSScore { get; set; }
        
        // Parsed skills from resume
        public string? ParsedSkills { get; set; }
        
        // Parsed experience from resume
        public string? ParsedExperience { get; set; }
        
        // Overall ATS feedback
        public string? ATSFeedback { get; set; }
    }
}