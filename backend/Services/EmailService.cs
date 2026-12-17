using EmployeeOnboarding.API.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _emailSettings;
        private readonly ILogger<EmailService> _logger;
        private static readonly HttpClient _httpClient = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };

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
                        <h2 style='color: #333;'>Welcome to OnBoardPro!</h2>
                        <p>Hello {fullName},</p>
                        <p>Welcome to our team! Your account has been successfully created in our employee onboarding system.</p>
                        <p><strong>Username:</strong> {username}</p>
                        <p style='text-align: center;'>
                            <a href='{_emailSettings.BaseUrl?.Trim().TrimEnd('/')}/login' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Login to OnBoardPro</a>
                        </p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendPasswordResetEmailAsync(string email, string fullName, string token)
        {
            var resetLink = $"{_emailSettings.BaseUrl?.Trim().TrimEnd('/')}/reset-password?token={token}";
            var subject = "Reset Your OnBoardPro Password";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>
                        <h2 style='color: #333;'>Password Reset Request</h2>
                        <p>Hello {fullName},</p>
                        <p>To reset your password, click the button below:</p>
                        <p style='text-align: center;'>
                            <a href='{resetLink}' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Reset Password</a>
                        </p>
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
                        <p>After careful review, we regret to inform you that your registration request has not been approved at this time.</p>
                        <p><strong>Reason:</strong> {reason}</p>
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
                        <h2 style='color: #333;'>Welcome to OnBoardPro!</h2>
                        <p>Hello {fullName},</p>
                        <p>Congratulations! Your registration request has been approved, and your OnBoardPro account has been created.</p>
                        <p><strong>Your login credentials:</strong><br>
                        Username: {username}<br>
                        Temporary Password: {tempPassword}</p>
                        <p><strong>Important:</strong> For security reasons, please change your temporary password when you first log in.</p>
                        <p style='text-align: center;'>
                            <a href='{_emailSettings.BaseUrl?.Trim().TrimEnd('/')}/login' style='display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 4px;'>Login to OnBoardPro</a>
                        </p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, subject, body);
        }

        private async Task SendEmailAsync(string to, string subject, string body)
        {
            var apiKey = _emailSettings.BrevoApiKey;
            if (string.IsNullOrWhiteSpace(apiKey))
            {
                _logger.LogWarning($"BrevoApiKey is not configured; skipping email to {to} ({subject}).");
                return;
            }

            try
            {
                var payload = new
                {
                    sender = new { name = _emailSettings.FromName ?? "OnBoardPro HR", email = _emailSettings.FromEmail },
                    to = new[] { new { email = to } },
                    subject = subject,
                    htmlContent = body
                };

                using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
                request.Headers.Add("api-key", apiKey);
                request.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

                var response = await _httpClient.SendAsync(request);
                var responseText = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogError($"Brevo API error ({response.StatusCode}) sending to {to}: {responseText}");
                }
                else
                {
                    _logger.LogInformation($"Email sent successfully via Brevo to {to} with subject: {subject}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error sending email via Brevo to {to} with subject: {subject}");
            }
        }
    }
}

