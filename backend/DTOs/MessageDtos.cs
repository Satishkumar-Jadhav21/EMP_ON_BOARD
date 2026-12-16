using EmployeeOnboarding.API.Models;

namespace EmployeeOnboarding.API.DTOs
{
    public class MessageDto
    {
        public int Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
        public bool IsRead { get; set; }
        public MessageDirection Direction { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
    }

    public class CreateMessageDto
    {
        public string Content { get; set; } = string.Empty;
        public MessageDirection Direction { get; set; }
        public int EmployeeId { get; set; }
    }

    public class UpdateMessageReadStatusDto
    {
        public bool IsRead { get; set; }
    }
}