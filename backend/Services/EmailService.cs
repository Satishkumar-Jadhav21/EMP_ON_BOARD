using EmployeeOnboarding.API.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _emailSettings;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IOptions<EmailSettings> emailSettings, ILogger<EmailService> logger)
        {
            _emailSettings = emailSettings.Value;
            _logger = logger;
        }

        public async Task SendWelcomeEmailAsync(string email, string fullName, string username)
        {
            var subject = "Welcome to OnBoardPro - Your Onboarding Platform";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>
                        <h2 style='color: #333;'>Welcome to EmployeeOn!</h2>
                        <p>Hello {fullName},</p>
                        <p>Welcome to our team! We're excited to have you on board. Your account has been successfully created in our employee onboarding system.</p>
                        <p><strong>Your login credentials:</strong><br>
                        Username: {username}<br>
                        (You've already set your password during registration)</p>
                        <p>You can access the platform by clicking the button below:</p>
                        <p style='text-align: center;'>
                            <a href='{_emailSettings.BaseUrl}/login' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Login to EmployeeOn</a>
                        </p>
                        <p>If you have any questions or need assistance, please contact your HR representative.</p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendPasswordResetEmailAsync(string email, string fullName, string token)
        {
            var resetLink = $"{_emailSettings.BaseUrl}/reset-password?token={token}";
            var subject = "Reset Your OnBoardPro Password";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>
                        <h2 style='color: #333;'>Password Reset Request</h2>
                        <p>Hello {fullName},</p>
                        <p>We received a request to reset your password for the EmployeeOn onboarding platform. If you didn't make this request, you can safely ignore this email.</p>
                        <p>To reset your password, click the button below:</p>
                        <p style='text-align: center;'>
                            <a href='{resetLink}' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Reset Password</a>
                        </p>
                        <p>This link will expire in 1 hour for security reasons.</p>
                        <p>If the button above doesn't work, copy and paste the following URL into your browser:</p>
                        <p style='background-color: #f5f5f5; padding: 10px; word-break: break-all;'>{resetLink}</p>
                        <p>If you need any assistance, please contact your HR representative.</p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendRegistrationRejectionEmailAsync(string email, string fullName, string reason)
        {
            var subject = "Registration Request Status - OnBoardPro";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>
                        <h2 style='color: #333;'>Registration Request Update</h2>
                        <p>Hello {fullName},</p>
                        <p>Thank you for your interest in joining our organization and submitting your registration in the EmployeeOn system.</p>
                        <p>After careful review, we regret to inform you that your registration request has not been approved at this time.</p>
                        <p><strong>Reason:</strong> {reason}</p>
                        <p>If you have any questions or would like more information, please feel free to contact the HR department.</p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendAccountCredentialsEmailAsync(string email, string firstName, string lastName, string username, string tempPassword)
        {
            var fullName = $"{firstName} {lastName}";
            var subject = "Your OnBoardPro Account Has Been Approved";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>
                        <h2 style='color: #333;'>Welcome to EmployeeOn!</h2>
                        <p>Hello {fullName},</p>
                        <p>Congratulations! Your registration request has been approved, and your EmployeeOn account has been created.</p>
                        <p><strong>Your login credentials:</strong><br>
                        Username: {username}<br>
                        Temporary Password: {tempPassword}</p>
                        <p><strong>Important:</strong> For security reasons, please change your temporary password when you first log in.</p>
                        <p>You can access the platform by clicking the button below:</p>
                        <p style='text-align: center;'>
                            <a href='{_emailSettings.BaseUrl}/login' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Login to EmployeeOn</a>
                        </p>
                        <p>If you have any questions or need assistance, please contact your HR representative.</p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        private async Task SendEmailAsync(string to, string subject, string body)
        {
            try
            {
                // Create the mail message
                var mailMessage = new MailMessage
                {
                    From = new MailAddress(_emailSettings.FromEmail, _emailSettings.FromName),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };
                
                mailMessage.To.Add(to);
                
                // Configure the SMTP client
                var smtpClient = new SmtpClient
                {
                    Host = _emailSettings.SmtpServer,
                    Port = _emailSettings.SmtpPort,
                    EnableSsl = _emailSettings.EnableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(_emailSettings.SmtpUsername, _emailSettings.SmtpPassword)
                };
                
                // Send the email
                await smtpClient.SendMailAsync(mailMessage);
                _logger.LogInformation($"Email sent successfully to {to} with subject: {subject}");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error sending email to {to} with subject: {subject}");
                throw;
            }
        }
    }
}