using EmployeeOnboarding.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AiController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AiController> _logger;
        private static readonly HttpClient _httpClient = new HttpClient { Timeout = TimeSpan.FromSeconds(25) };

        public AiController(IConfiguration configuration, ApplicationDbContext context, ILogger<AiController> logger)
        {
            _configuration = configuration;
            _context = context;
            _logger = logger;
        }

        public class AiChatRequest
        {
            public string Message { get; set; } = string.Empty;
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] AiChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Message))
                return BadRequest(new { message = "Message cannot be empty." });

            var apiKey = _configuration["Gemini:ApiKey"];
            if (string.IsNullOrWhiteSpace(apiKey))
                return StatusCode(500, new { message = "Gemini API key is not configured on the server." });

            try
            {
                var userIdStr = User.FindFirstValue("UserId");
                var role = User.FindFirstValue(ClaimTypes.Role) ?? "Employee";
                string userContext = $"User Role: {role}.";

                if (int.TryParse(userIdStr, out int userId))
                {
                    var employee = await _context.Employees.FirstOrDefaultAsync(e => e.UserId == userId);
                    if (employee != null)
                    {
                        var pendingTasks = await _context.Tasks
                            .Where(t => t.EmployeeId == employee.Id && t.Status != "Completed")
                            .Select(t => t.Title)
                            .ToListAsync();

                        userContext = $@"Logged-in User: {employee.FirstName} {employee.LastName}
Role: {role}
Position: {employee.Position}
Department: {employee.Department}
Onboarding Progress: {employee.OnboardingProgress}%
Pending Tasks ({pendingTasks.Count}): {(pendingTasks.Any() ? string.Join(", ", pendingTasks) : "None")}";
                    }

                    if (role == "HR")
                    {
                        var pendingRegs = await _context.RegistrationRequests.CountAsync(r => r.Status == "Pending");
                        var pendingDocs = await _context.Documents.CountAsync(d => d.Status == "Pending");
                        userContext += $"\nHR Overview: {pendingRegs} pending registration requests, {pendingDocs} documents awaiting verification.";
                    }
                }

                string systemInstruction = $@"You are OnBoardPro AI Copilot, a helpful, concise assistant inside an Employee Onboarding web platform.
Use the user's live context below to personalize your help. Keep answers clear, friendly, and under 150 words unless asked for details.
If the user is an Employee, help them understand onboarding steps, pending tasks, document uploads, and workplace best practices.
If the user is HR, help them draft onboarding tasks, welcome emails, interview questions, or review metrics.

Live Context:
{userContext}";

                var payload = new
                {
                    system_instruction = new
                    {
                        parts = new[] { new { text = systemInstruction } }
                    },
                    contents = new[]
                    {
                        new
                        {
                            role = "user",
                            parts = new[] { new { text = request.Message } }
                        }
                    }
                };

                var endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + Uri.EscapeDataString(apiKey.Trim()); 
                using var httpContent = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
                var response = await _httpClient.PostAsync(endpoint, httpContent);
                var jsonString = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogError($"Gemini API error ({response.StatusCode}): {jsonString}");
                    return StatusCode(502, new { message = "AI service is temporarily unavailable. Please try again." });
                }

                using var doc = JsonDocument.Parse(jsonString);
                var reply = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                return Ok(new { reply });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in AiController.Chat");
                return StatusCode(500, new { message = $"AI Error: {ex.Message}" });
            }
        }
    }
}






