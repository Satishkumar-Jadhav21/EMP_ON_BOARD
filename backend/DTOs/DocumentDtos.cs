namespace EmployeeOnboarding.API.DTOs
{
    public class DocumentDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string FileType { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string DocumentType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? RejectionReason { get; set; }
        public DateTime UploadedAt { get; set; }
        public DateTime? VerifiedAt { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
        public int? VerifiedById { get; set; }
        public string? VerifiedByName { get; set; }
    }

    public class UploadDocumentDto
    {
        public string Name { get; set; } = string.Empty;
        public string DocumentType { get; set; } = string.Empty;
        public int EmployeeId { get; set; }
        // File will be handled separately in the controller via IFormFile
    }

    public class VerifyDocumentDto
    {
        public string Status { get; set; } = "Verified";
        public string? RejectionReason { get; set; }
    }

    public class RejectDocumentDto
    {
        public string Reason { get; set; } = string.Empty;
    }
}