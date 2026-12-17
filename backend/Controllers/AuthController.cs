using EmployeeOnboarding.API.DTOs;
using EmployeeOnboarding.API.Models;
using EmployeeOnboarding.API.Repositories;
using EmployeeOnboarding.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace EmployeeOnboarding.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly IEmployeeRepository _employeeRepository;
        private readonly ITaskRepository _taskRepository;
        private readonly AuthHelper _authHelper;
        private readonly ILogger<AuthController> _logger;
        private readonly IEmailService _emailService;

        public AuthController(
            IUserRepository userRepository, 
            IEmployeeRepository employeeRepository, 
            ITaskRepository taskRepository, 
            AuthHelper authHelper, 
            ILogger<AuthController> logger,
            IEmailService emailService)
        {
            _userRepository = userRepository;
            _employeeRepository = employeeRepository;
            _taskRepository = taskRepository;
            _authHelper = authHelper;
            _logger = logger;
            _emailService = emailService;
        }

        // Simple endpoint to check if backend is up and running
        [HttpGet("ping")]
        public ActionResult Ping()
        {
            return Ok(new { message = "API is running", timestamp = DateTime.UtcNow });
        }
        
                [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(UserLoginDto loginDto)
        {
            try
            {
                _logger.LogInformation($"Login attempt for username: {loginDto.Username}");
                var user = await _userRepository.GetByUsernameAsync(loginDto.Username);
                if (user == null)
                {
                    _logger.LogWarning($"Login failed: Username not found: {loginDto.Username}");
                    return Unauthorized("Invalid username or password");
                }

                bool passwordValid = _authHelper.VerifyPasswordHash(loginDto.Password, user.PasswordHash, user.PasswordSalt);
                if (!passwordValid)
                {
                    _logger.LogWarning($"Login failed: Invalid password for user: {loginDto.Username}");
                    return Unauthorized("Invalid username or password");
                }

                bool isFirstLogin = !user.LastLogin.HasValue;
                user.LastLogin = DateTime.UtcNow;
                await _userRepository.UpdateAsync(user);

                if (isFirstLogin && user.Role == "Employee")
                {
                    try
                    {
                        var employee = await _employeeRepository.GetByUserIdAsync(user.Id);
                        if (employee != null)
                        {
                            var hrUsers = await _userRepository.GetUsersByRoleAsync("HR");
                            if (hrUsers.Any())
                            {
                                var hrUser = hrUsers.First();
                                var hrEmployee = await _employeeRepository.GetByUserIdAsync(hrUser.Id);
                                if (hrEmployee != null)
                                {
                                    var newTask = new OnboardingTask
                                    {
                                        Title = $"Permission Request: {employee.FirstName} {employee.LastName}",
                                        Description = $"New employee {employee.FirstName} {employee.LastName} ({employee.Position}, {employee.Department}) has logged in for the first time and needs permission review.",
                                        Category = "Permissions",
                                        Priority = 2,
                                        DueDate = DateTime.UtcNow.AddDays(1),
                                        Status = "Pending",
                                        EmployeeId = hrEmployee.Id,
                                        CreatedById = user.Id
                                    };
                                    await _taskRepository.AddAsync(newTask);
                                }
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Error creating permission request task");
                    }
                }

                var token = _authHelper.CreateToken(user);
                return new AuthResponseDto
                {
                    Token = token,
                    User = new UserResponseDto
                    {
                        Id = user.Id,
                        Username = user.Username,
                        Email = user.Email,
                        Role = user.Role
                    },
                    Expiration = DateTime.Now.AddDays(1)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error during login for username: {loginDto.Username}");
                return StatusCode(500, "An error occurred during login. Please try again later.");
            }
        }

        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(UserRegisterDto registerDto)
        {
            try
            {
                if (await _userRepository.UsernameExistsAsync(registerDto.Username))
                {
                    return BadRequest("Username already exists");
                }

                if (await _userRepository.EmailExistsAsync(registerDto.Email))
                {
                    return BadRequest("Email already exists");
                }

                _authHelper.CreatePasswordHash(registerDto.Password, out byte[] passwordHash, out byte[] passwordSalt);

                var user = new User
                {
                    Username = registerDto.Username,
                    Email = registerDto.Email,
                    PasswordHash = passwordHash,
                    PasswordSalt = passwordSalt,
                    Role = registerDto.Role,
                    CreatedAt = DateTime.UtcNow
                };

                await _userRepository.AddAsync(user);

                // Create employee record for the user
                var employee = new Employee
                {
                    FirstName = registerDto.FirstName,
                    LastName = registerDto.LastName,
                    Position = registerDto.Position,
                    Department = registerDto.Department,
                    JoinDate = registerDto.JoinDate,
                    UserId = user.Id
                };

                await _employeeRepository.AddAsync(employee);

                var token = _authHelper.CreateToken(user);

                return new AuthResponseDto
                {
                    Token = token,
                    User = new UserResponseDto
                    {
                        Id = user.Id,
                        Username = user.Username,
                        Email = user.Email,
                        Role = user.Role
                    },
                    Expiration = DateTime.Now.AddDays(1)
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during registration");
                return StatusCode(500, "An error occurred during registration. Please try again later.");
            }
        }

        [HttpPost("forgot-password")]
        public async Task<ActionResult> ForgotPassword(ForgotPasswordDto forgotPasswordDto)
        {
            try
            {
                _logger.LogInformation($"Password reset requested for email: {forgotPasswordDto.Email}");
                
                // Find user by email
                var user = await _userRepository.GetByEmailAsync(forgotPasswordDto.Email);
                
                if (user == null)
                {
                    // Don't reveal that the email doesn't exist for security reasons
                    // Instead, return success as if we sent the email
                    _logger.LogWarning($"Password reset requested for non-existent email: {forgotPasswordDto.Email}");
                    return Ok(new { message = "If the email exists in our system, a password reset link has been sent." });
                }
                
                // Check if there's an existing valid reset token
                bool hasValidToken = !string.IsNullOrEmpty(user.PasswordResetToken) && 
                                    user.ResetTokenExpires.HasValue && 
                                    user.ResetTokenExpires.Value > DateTime.UtcNow.AddMinutes(10); // Token has at least 10 minutes left

                string token;
                if (hasValidToken)
                {
                    // Reuse the existing token if it's still valid
                    token = user.PasswordResetToken!;
                    _logger.LogInformation($"Reusing existing valid reset token for user: {user.Email}");
                }
                else
                {
                    // Generate random token
                    var tokenBytes = RandomNumberGenerator.GetBytes(64);
                    token = Convert.ToBase64String(tokenBytes)
                        .Replace("/", "_")
                        .Replace("+", "-")
                        .Replace("=", "");
                    
                    // Set token expiration to 24 hours from now (changed from 1 hour)
                    user.PasswordResetToken = token;
                    user.ResetTokenExpires = DateTime.UtcNow.AddHours(24);
                    
                    // Update user with reset token
                    await _userRepository.UpdateAsync(user);
                    _logger.LogInformation($"Generated new reset token for user: {user.Email}");
                }
                
                // Get associated employee data for personalized email
                var employee = await _employeeRepository.GetByUserIdAsync(user.Id);
                string name = employee != null ? $"{employee.FirstName} {employee.LastName}" : user.Username;
                
                // Send the password reset email
                await _emailService.SendPasswordResetEmailAsync(user.Email, name, token);
                
                _logger.LogInformation($"Password reset email sent to {user.Email}");
                
                // Return success message
                return Ok(new { 
                    message = "If the email exists in our system, a password reset link has been sent."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error processing password reset for email: {forgotPasswordDto.Email}");
                return StatusCode(500, "An error occurred processing your request. Please try again later.");
            }
        }
        
        [HttpPost("reset-password")]
        public async Task<ActionResult> ResetPassword(ResetPasswordDto resetPasswordDto)
        {
            try
            {
                // Log the beginning of the reset password process with token preview
                _logger.LogInformation($"Password reset attempt with token: {resetPasswordDto.Token.Substring(0, Math.Min(10, resetPasswordDto.Token.Length))}...");
                
                // Log the password length for debugging
                _logger.LogInformation($"New password length: {resetPasswordDto.NewPassword.Length}");
                
                // First check if ANY user has this token, regardless of expiration
                var user = await _userRepository.GetByResetTokenNoExpirationCheckAsync(resetPasswordDto.Token);
                
                if (user == null)
                {
                    _logger.LogWarning($"Password reset attempt with invalid token: {resetPasswordDto.Token.Substring(0, Math.Min(10, resetPasswordDto.Token.Length))}...");
                    return BadRequest(new { message = "Invalid reset token. Please request a new password reset link." });
                }
                
                // Log that we found a user with this token
                _logger.LogInformation($"Found user with ID: {user.Id}, email: {user.Email} for reset token");
                
                // Now check if the token has expired
                if (user.ResetTokenExpires == null || user.ResetTokenExpires < DateTime.UtcNow)
                {
                    _logger.LogWarning($"Password reset attempt with expired token for user ID: {user.Id}, email: {user.Email}, token expiry: {user.ResetTokenExpires}");
                    return BadRequest(new { message = "Your password reset link has expired. Please request a new one." });
                }
                
                // Log that the token is valid and not expired
                _logger.LogInformation($"Token is valid and not expired for user ID: {user.Id}, email: {user.Email}");
                
                // Update user's password
                _logger.LogInformation("Creating password hash...");
                _authHelper.CreatePasswordHash(resetPasswordDto.NewPassword, out byte[] passwordHash, out byte[] passwordSalt);
                
                _logger.LogInformation($"Password hash created. Hash length: {passwordHash.Length}, Salt length: {passwordSalt.Length}");
                
                user.PasswordHash = passwordHash;
                user.PasswordSalt = passwordSalt;
                
                // Clear the reset token fields
                user.PasswordResetToken = null;
                user.ResetTokenExpires = null;
                
                // Update the user in the database
                _logger.LogInformation($"Attempting to update user in database...");
                await _userRepository.UpdateAsync(user);
                
                _logger.LogInformation($"Password reset successful for user ID: {user.Id}, email: {user.Email}");
                
                // Return success message
                return Ok(new { 
                    message = "Password has been reset successfully. You can now log in with your new password."
                });
            }
            catch (Exception ex)
            {
                // More detailed logging to help diagnose the issue
                string detailedError = $"Error during password reset: {ex.Message}";
                if (ex.InnerException != null)
                {
                    detailedError += $" Inner exception: {ex.InnerException.Message}";
                }
                
                // Log the stack trace for debugging
                _logger.LogError(ex, detailedError);
                
                // Check for specific types of exceptions
                if (ex is DbUpdateException dbEx)
                {
                    _logger.LogError(dbEx, $"Database error during password reset. Entity entries: {dbEx.Entries.Count}");
                    return StatusCode(500, new { message = "A database error occurred while resetting your password. Please try again later.", 
                        detail = $"Database error: {dbEx.Message}" });
                }
                
#if DEBUG
                // Only show detailed error information in development environment
                return StatusCode(500, new { 
                    message = "An error occurred while resetting your password. Please try again later.",
                    detail = detailedError,
                    stackTrace = ex.StackTrace
                });
#else
                return StatusCode(500, new { message = "An error occurred while resetting your password. Please try again later." });
#endif
            }
        }

        [HttpPost("change-password")]
        [Authorize] // This ensures the user must be logged in
        public async Task<ActionResult> ChangePassword([FromBody] ChangePasswordDto changePasswordDto)
        {
            try
            {
                _logger.LogInformation("Password change request received");
                
                // Get user ID from claims
                var userId = User.FindFirstValue("UserId"); // Changed from ClaimTypes.NameIdentifier to match the claim name in AuthHelper.CreateToken
                if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int parsedUserId))
                {
                    _logger.LogWarning("Invalid user ID in token during password change attempt");
                    return Unauthorized(new { message = "Invalid authentication" });
                }

                _logger.LogInformation($"Processing password change for user ID: {parsedUserId}");

                // Get user from database
                var user = await _userRepository.GetByIdAsync(parsedUserId);
                if (user == null)
                {
                    _logger.LogWarning($"User not found for ID {parsedUserId} during password change");
                    return Unauthorized(new { message = "Invalid authentication" });
                }

                // Verify current password
                bool isPasswordValid = _authHelper.VerifyPasswordHash(
                    changePasswordDto.CurrentPassword,
                    user.PasswordHash,
                    user.PasswordSalt
                );

                if (!isPasswordValid)
                {
                    _logger.LogWarning($"Invalid current password for user ID {parsedUserId} during password change");
                    return BadRequest(new { message = "Current password is incorrect" });
                }

                // Create new password hash
                _authHelper.CreatePasswordHash(
                    changePasswordDto.NewPassword,
                    out byte[] passwordHash,
                    out byte[] passwordSalt
                );

                // Update user with new password
                user.PasswordHash = passwordHash;
                user.PasswordSalt = passwordSalt;
                
                await _userRepository.UpdateAsync(user);

                _logger.LogInformation($"Password changed successfully for user ID {parsedUserId}");
                
                return Ok(new { message = "Password changed successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during password change");
                return StatusCode(500, new { message = $"An error occurred while changing your password: {ex.Message}" });
            }
        }
    }
}


