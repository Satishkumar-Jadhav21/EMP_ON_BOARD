using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EmployeeOnboarding.API.DTOs;
using EmployeeOnboarding.API.Models;
using EmployeeOnboarding.API.Repositories;
using EmployeeOnboarding.API.Services;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.IO;
using System.Text.Json;

namespace EmployeeOnboarding.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RegistrationController : ControllerBase
    {
        private readonly IRegistrationRepository _registrationRepository;
        private readonly IUserRepository _userRepository;
        private readonly IEmployeeRepository _employeeRepository;
        private readonly AuthHelper _authHelper;
        private readonly ILogger<RegistrationController> _logger;
        private readonly IResumeParserService _resumeParserService;
        private readonly IEmailService _emailService;

        public RegistrationController(
            IRegistrationRepository registrationRepository,
            IUserRepository userRepository,
            IEmployeeRepository employeeRepository,
            AuthHelper authHelper,
            ILogger<RegistrationController> logger,
            IResumeParserService resumeParserService,
            IEmailService emailService)
        {
            _registrationRepository = registrationRepository;
            _userRepository = userRepository;
            _employeeRepository = employeeRepository;
            _authHelper = authHelper;
            _logger = logger;
            _resumeParserService = resumeParserService;
            _emailService = emailService;
        }

        [HttpPost]
        public async Task<ActionResult<RegistrationResponseDto>> SubmitRequest([FromForm] RegistrationRequestDto request, IFormFile? resumeFile)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                // Check if username already exists
                var existingUser = await _userRepository.GetByUsernameAsync(request.Username);
                if (existingUser != null)
                {
                    return BadRequest(new { message = "Username already exists" });
                }

                // Check if email already exists
                var existingEmail = await _registrationRepository.GetByEmailAsync(request.Email);
                if (existingEmail != null)
                {
                    return BadRequest(new { message = "Email already exists" });
                }

                var registrationRequest = new RegistrationRequest
                {
                    Username = request.Username,
                    Email = request.Email,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Position = request.Position ?? string.Empty,
                    Department = request.Department ?? string.Empty,
                    RequestDate = DateTime.UtcNow,
                    Status = "Pending",
                    // Initialize with empty default values to prevent null database errors
                    ParsedSkills = "[]",
                    ParsedExperience = "[]",
                    ATSFeedback = "Resume not processed"
                };

                // Handle resume file upload if provided
                if (resumeFile != null && resumeFile.Length > 0)
                {
                    try
                    {
                        _logger.LogInformation($"Processing resume file: {resumeFile.FileName}, size: {resumeFile.Length} bytes");

                        // Store file metadata
                        registrationRequest.ResumeFileName = resumeFile.FileName;
                        registrationRequest.ResumeFileType = Path.GetExtension(resumeFile.FileName).TrimStart('.');
                        registrationRequest.ResumeFileSize = resumeFile.Length;

                        // Store file data safely with proper length check
                        using (var memoryStream = new MemoryStream())
                        {
                            await resumeFile.CopyToAsync(memoryStream);
                            if (memoryStream.Length > 0)
                            {
                                registrationRequest.ResumeData = memoryStream.ToArray();
                                _logger.LogInformation($"Successfully stored resume data, size: {registrationRequest.ResumeData.Length} bytes");
                            }
                            else
                            {
                                _logger.LogWarning("Resume file stream was empty");
                            }
                        }

                        // Use the APY Hub Resume Parser Service for resume parsing and ATS scoring
                        // Only proceed if we have valid resume data
                        if (registrationRequest.ResumeData != null && registrationRequest.ResumeData.Length > 0)
                        {
                            try
                            {
                                var (atsScore, parsedSkills, parsedExperience, atsFeedback) = 
                                    await _resumeParserService.ParseResumeAsync(
                                        registrationRequest.ResumeData, 
                                        registrationRequest.ResumeFileName, 
                                        request.Position ?? "Unspecified Position");
                                
                                // Store ATS results from the APY Hub service
                                registrationRequest.ATSScore = atsScore;
                                registrationRequest.ATSFeedback = atsFeedback ?? "Resume processing completed";
                                registrationRequest.ParsedSkills = parsedSkills ?? "[]";
                                registrationRequest.ParsedExperience = parsedExperience ?? "[]";
                                
                                _logger.LogInformation($"Resume processed with ATS score: {atsScore}");
                            }
                            catch (Exception ex)
                            {
                                _logger.LogError(ex, "Error during resume parsing with APY Hub service");
                                // Set default values on error
                                registrationRequest.ATSScore = 65; // Default score
                                registrationRequest.ATSFeedback = "Error during resume processing. Default score assigned.";
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Error processing resume file");
                        // Continue with registration even if resume processing fails
                        registrationRequest.ATSScore = 60; // Lower default score on file processing error
                        registrationRequest.ATSFeedback = "Error processing resume file. Default score assigned.";
                    }
                }

                try
                {
                    var createdRequest = await _registrationRepository.AddAsync(registrationRequest);
                    _logger.LogInformation($"Successfully created registration request with ID: {createdRequest.Id}");
                    
                    return CreatedAtAction(
                        nameof(GetById), 
                        new { id = createdRequest.Id },
                        new RegistrationResponseDto
                        {
                            Id = createdRequest.Id,
                            Username = createdRequest.Username,
                            Email = createdRequest.Email,
                            FirstName = createdRequest.FirstName ?? string.Empty,
                            LastName = createdRequest.LastName ?? string.Empty,
                            Position = createdRequest.Position ?? string.Empty,
                            Department = createdRequest.Department ?? string.Empty,
                            Status = createdRequest.Status,
                            RequestDate = createdRequest.RequestDate,
                            ResumeFileName = createdRequest.ResumeFileName,
                            ATSScore = createdRequest.ATSScore,
                            ParsedSkills = createdRequest.ParsedSkills,
                            ParsedExperience = createdRequest.ParsedExperience,
                            ATSFeedback = createdRequest.ATSFeedback
                        }
                    );
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Database error while saving registration request");
                    return StatusCode(500, "A database error occurred while saving your registration. Please try again later.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled exception in SubmitRequest");
                return StatusCode(500, "An unexpected error occurred. Please try again later.");
            }
        }

        [HttpGet]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<RegistrationResponseDto>>> GetAll()
        {
            var requests = await _registrationRepository.GetAllAsync();
            var responseDtos = new List<RegistrationResponseDto>();

            foreach (var request in requests)
            {
                responseDtos.Add(new RegistrationResponseDto
                {
                    Id = request.Id,
                    Username = request.Username,
                    Email = request.Email,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Position = request.Position ?? string.Empty,
                    Department = request.Department ?? string.Empty,
                    Status = request.Status,
                    RequestDate = request.RequestDate,
                    ResumeFileName = request.ResumeFileName,
                    ATSScore = request.ATSScore,
                    ParsedSkills = request.ParsedSkills,
                    ParsedExperience = request.ParsedExperience,
                    ATSFeedback = request.ATSFeedback
                });
            }

            return Ok(responseDtos);
        }

        [HttpGet("pending")]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<RegistrationResponseDto>>> GetPending()
        {
            var requests = await _registrationRepository.GetPendingAsync();
            var responseDtos = new List<RegistrationResponseDto>();

            foreach (var request in requests)
            {
                responseDtos.Add(new RegistrationResponseDto
                {
                    Id = request.Id,
                    Username = request.Username,
                    Email = request.Email,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Position = request.Position ?? string.Empty,
                    Department = request.Department ?? string.Empty,
                    Status = request.Status,
                    RequestDate = request.RequestDate,
                    ResumeFileName = request.ResumeFileName,
                    ATSScore = request.ATSScore,
                    ParsedSkills = request.ParsedSkills,
                    ParsedExperience = request.ParsedExperience,
                    ATSFeedback = request.ATSFeedback
                });
            }

            return Ok(responseDtos);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<RegistrationResponseDto>> GetById(int id)
        {
            var request = await _registrationRepository.GetByIdAsync(id);
            if (request == null)
            {
                return NotFound();
            }

            return Ok(new RegistrationResponseDto
            {
                Id = request.Id,
                Username = request.Username,
                Email = request.Email,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Position = request.Position ?? string.Empty,
                Department = request.Department ?? string.Empty,
                Status = request.Status,
                RequestDate = request.RequestDate,
                ResumeFileName = request.ResumeFileName,
                ATSScore = request.ATSScore,
                ParsedSkills = request.ParsedSkills,
                ParsedExperience = request.ParsedExperience,
                ATSFeedback = request.ATSFeedback
            });
        }

        [HttpPut("{id}/process")]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<ProcessRegistrationResponseDto>> ProcessRequest(int id, [FromBody] ProcessRegistrationDto processData)
        {
            var request = await _registrationRepository.GetByIdAsync(id);
            if (request == null)
            {
                return NotFound();
            }

            if (request.Status != "Pending")
            {
                return BadRequest(new { message = "Only pending registration requests can be processed" });
            }

            if (processData.IsApproved)
            {
                // Approve the request and create a new user
                request.Status = "Approved";
                request.ApprovedDate = DateTime.UtcNow;
                
                // Get user ID from claims
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int currentUserId))
                {
                    request.ProcessedById = currentUserId;
                }
                
                // Generate a temporary password
                string tempPassword = _authHelper.GenerateRandomPassword();
                // Create hash and salt for the password
                byte[] passwordHash, passwordSalt;
                _authHelper.CreatePasswordHash(tempPassword, out passwordHash, out passwordSalt);

                // Create a new user
                var user = new User
                {
                    Username = request.Username,
                    PasswordHash = passwordHash,
                    PasswordSalt = passwordSalt,
                    Email = request.Email,
                    Role = "Employee",
                    CreatedAt = DateTime.UtcNow
                };

                // Add the user to the database
                await _userRepository.AddAsync(user);
                
                // Store the created user ID in the request
                request.CreatedUserId = user.Id;
                
                // Create a new employee record linked to the user
                var employee = new Employee
                {
                    UserId = user.Id,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Position = request.Position,
                    Department = request.Department,
                    JoinDate = DateTime.UtcNow
                };
                
                // Add the employee to the database
                await _employeeRepository.AddAsync(employee);
                
                // Update the registration request status
                await _registrationRepository.UpdateAsync(request);

                // Send confirmation email with credentials. Account creation has
                // already succeeded, so an SMTP failure must not turn approval
                // into a misleading 500 response or cause duplicate approvals.
                try
                {
                    await _emailService.SendAccountCredentialsEmailAsync(
                        request.Email,
                        request.FirstName,
                        request.LastName,
                        user.Username,
                        tempPassword
                    );
                }
                catch (Exception emailException)
                {
                    _logger.LogWarning(emailException,
                        "Employee account {Username} was created, but the approval email could not be sent to {Email}",
                        user.Username,
                        request.Email);

                    return Ok(new ProcessRegistrationResponseDto
                    {
                        IsApproved = true,
                        Username = user.Username,
                        TempPassword = tempPassword,
                        Message = "Registration approved and user account created, but the approval email could not be sent."
                    });
                }

                // Return the user credentials
                return Ok(new ProcessRegistrationResponseDto
                {
                    IsApproved = true,
                    Username = user.Username,
                    TempPassword = tempPassword,
                    Message = "Registration request approved and user account created"
                });
            }
            else
            {
                // Reject the request
                request.Status = "Rejected";
                request.RejectionReason = processData.RejectionReason;
                request.RejectedDate = DateTime.UtcNow;
                
                // Get user ID from claims
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int currentUserId))
                {
                    request.ProcessedById = currentUserId;
                }
                
                await _registrationRepository.UpdateAsync(request);

                return Ok(new ProcessRegistrationResponseDto
                {
                    IsApproved = false,
                    Username = request.Username,
                    TempPassword = string.Empty,
                    Message = "Registration request rejected successfully"
                });
            }
        }
        
        [HttpGet("{id}/resume")]
        [Authorize(Roles = "HR")]
        public async Task<IActionResult> DownloadResume(int id)
        {
            var request = await _registrationRepository.GetByIdAsync(id);
            if (request == null)
            {
                return NotFound("Registration request not found");
            }
            
            if (request.ResumeData == null || request.ResumeFileName == null)
            {
                return NotFound("No resume found for this registration request");
            }
            
            return File(request.ResumeData, GetContentType(request.ResumeFileType), request.ResumeFileName);
        }
        
        private string GetContentType(string? fileExtension)
        {
            if (string.IsNullOrEmpty(fileExtension))
                return "application/octet-stream";
                
            switch (fileExtension.ToLower().TrimStart('.'))
            {
                case "pdf":
                    return "application/pdf";
                case "docx":
                    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                case "doc":
                    return "application/msword";
                case "txt":
                    return "text/plain";
                case "rtf":
                    return "application/rtf";
                default:
                    return "application/octet-stream";
            }
        }
    }
}
