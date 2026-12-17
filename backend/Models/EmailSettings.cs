using System;

namespace EmployeeOnboarding.API.Models
{
    public class EmailSettings
    {
        // Mailgun settings
        public required string MailgunApiKey { get; set; }
        public required string MailgunDomain { get; set; }
        public string MailgunRegion { get; set; } = "US"; // Default to US region, can be "EU" if using EU region
        
        // Common email settings still needed
        public required string FromEmail { get; set; }
        public required string FromName { get; set; }
        public required string BaseUrl { get; set; }
        
        // Legacy SMTP settings (can be kept for backward compatibility if needed)
        public required string SmtpServer { get; set; }
        public int SmtpPort { get; set; }
        public required string SmtpUsername { get; set; }
        public required string SmtpPassword { get; set; }
        public bool EnableSsl { get; set; }
    
        public string BrevoApiKey { get; set; } = string.Empty;
}
}

