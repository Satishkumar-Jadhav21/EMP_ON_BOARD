using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeOnboarding.API.Models
{
    public enum MessageDirection
    {
        EmployeeToHR,
        HRToEmployee
    }

    public class Message
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public required string Content { get; set; }
        
        public DateTime SentAt { get; set; }
        
        public bool IsRead { get; set; }
        
        public MessageDirection Direction { get; set; }
        
        [ForeignKey("Employee")]
        public int EmployeeId { get; set; }
        
        public required virtual Employee Employee { get; set; }
    }
}