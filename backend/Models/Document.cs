using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeOnboarding.API.Models
{
    public class Document
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [Required, MaxLength(255)]
        public string FilePath { get; set; } = string.Empty;
        
        [Required, MaxLength(50)]
        public string FileType { get; set; } = string.Empty;
        
        public long FileSize { get; set; }
        
        // New property for BLOB storage
        public byte[]? FileData { get; set; }
        
        [Required]
        public string DocumentType { get; set; } = string.Empty; // ID Proof, Address Proof, Educational, Professional, etc.
        
        public string Status { get; set; } = "Pending"; // Pending, Verified, Rejected
        
        public string? RejectionReason { get; set; }
        
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? VerifiedAt { get; set; }
        
        [ForeignKey("Employee")]
        public int EmployeeId { get; set; }
        
        public Employee Employee { get; set; } = null!;
        
        [ForeignKey("VerifiedBy")]
        public int? VerifiedById { get; set; }
        
        public User? VerifiedBy { get; set; }
    }
}