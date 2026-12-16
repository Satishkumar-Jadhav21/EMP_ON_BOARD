using System;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace EmployeeOnboarding.API.DTOs
{
    public class RegisterRequestDto
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? Position { get; set; }
        public string? Department { get; set; }
    }

    public class RegistrationRequestDto
    {
        [Required]
        [StringLength(50, MinimumLength = 3)]
        public required string Username { get; set; }

        [Required]
        [EmailAddress]
        public required string Email { get; set; }

        [Required]
        [StringLength(50)]
        public required string FirstName { get; set; }

        [Required]
        [StringLength(50)]
        public required string LastName { get; set; }

        [StringLength(100)]
        public string? Position { get; set; }

        [StringLength(100)]
        public string? Department { get; set; }
        
        // ATS Score from frontend resume parsing
        public int? ATSScore { get; set; }
        
        // Parsed skills from resume
        public string? ParsedSkills { get; set; }
        
        // Parsed experience from resume
        public string? ParsedExperience { get; set; }
        
        // Overall ATS feedback
        public string? ATSFeedback { get; set; }
    }

    public class RegistrationResponseDto
    {
        public int Id { get; set; }
        public required string Username { get; set; }
        public required string Email { get; set; }
        public required string FirstName { get; set; }
        public required string LastName { get; set; }
        public string? Position { get; set; }
        public string? Department { get; set; }
        public required string Status { get; set; }
        public DateTime RequestDate { get; set; }
        public string? RejectionReason { get; set; }
        
        // Resume info
        public string? ResumeFileName { get; set; }
        
        // ATS Score info
        public int? ATSScore { get; set; }
        public string? ParsedSkills { get; set; }
        public string? ParsedExperience { get; set; }
        public string? ATSFeedback { get; set; }
    }

    public class ProcessRegistrationDto
    {
        [Required]
        public bool IsApproved { get; set; }

        public string? RejectionReason { get; set; }
    }

    public class ProcessRegistrationResponseDto
    {
        public bool IsApproved { get; set; }
        public required string Username { get; set; }
        public required string TempPassword { get; set; }
        public required string Message { get; set; }
    }
    
    // DTO for resume upload during registration
    public class UploadResumeDto
    {
        [Required]
        public IFormFile? ResumeFile { get; set; }
    }
    
    // ATS scoring result DTO
    public class ATSScoringResultDto
    {
        public int Score { get; set; }
        public required string Feedback { get; set; }
        public required string ParsedSkills { get; set; }
        public required string ParsedExperience { get; set; }
    }
}