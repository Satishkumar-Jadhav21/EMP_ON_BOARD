using System.ComponentModel.DataAnnotations;

namespace EmployeeOnboarding.API.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(50)]
        public string Username { get; set; } = string.Empty;
        
        [Required, MaxLength(100)]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        public byte[] PasswordHash { get; set; } = null!;
        
        [Required]
        public byte[] PasswordSalt { get; set; } = null!;
        
        [Required]
        public string Role { get; set; } = "Employee"; // HR or Employee
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? LastLogin { get; set; }
        
        // Password reset fields
        public string? PasswordResetToken { get; set; }
        
        public DateTime? ResetTokenExpires { get; set; }
        
        // Navigation properties
        public Employee? Employee { get; set; }
    }
}