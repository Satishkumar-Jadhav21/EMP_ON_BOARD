using EmployeeOnboarding.API.DTOs;
using EmployeeOnboarding.API.Models;
using EmployeeOnboarding.API.Repositories;
using EmployeeOnboarding.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EmployeeOnboarding.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmployeesController : ControllerBase
    {
        private readonly IEmployeeRepository _employeeRepository;
        private readonly IUserRepository _userRepository;
        private readonly ILogger<EmployeesController> _logger;
        private readonly AuthHelper _authHelper;

        public EmployeesController(
            IEmployeeRepository employeeRepository, 
            IUserRepository userRepository,
            ILogger<EmployeesController> logger,
            AuthHelper authHelper)
        {
            _employeeRepository = employeeRepository;
            _userRepository = userRepository;
            _logger = logger;
            _authHelper = authHelper;
        }

        // Get all employees - HR only
        [HttpGet]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetEmployees()
        {
            try
            {
                _logger.LogInformation("Fetching all employees");
                var employees = await _employeeRepository.GetAllAsync();
                _logger.LogInformation("Retrieved {Count} employees from database", employees.Count());
                
                var employeeDtos = new List<EmployeeDto>();
                
                foreach (var employee in employees)
                {
                    // Get the associated user to retrieve the email
                    var user = await _userRepository.GetByIdAsync(employee.UserId);
                    
                    employeeDtos.Add(new EmployeeDto
                    {
                        Id = employee.Id,
                        FirstName = employee.FirstName,
                        LastName = employee.LastName,
                        Position = employee.Position,
                        Department = employee.Department,
                        JoinDate = employee.JoinDate,
                        HasCompletedOnboarding = employee.HasCompletedOnboarding,
                        OnboardingProgress = employee.OnboardingProgress,
                        UserId = employee.UserId,
                        Phone = employee.Phone,
                        Address = employee.Address,
                        Email = user?.Email ?? string.Empty
                    });
                }

                _logger.LogInformation("Returning {Count} employee DTOs", employeeDtos.Count);
                return Ok(employeeDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting employees");
                return StatusCode(500, "An error occurred while retrieving employees.");
            }
        }

        // Get employee by ID
        [HttpGet("{id}")]
        public async Task<ActionResult<EmployeeDetailDto>> GetEmployee(int id)
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

                var employee = await _employeeRepository.GetEmployeeWithDetailsAsync(id);
                if (employee == null)
                {
                    return NotFound("Employee not found");
                }

                // Only HR can view any employee. Regular employees can only view themselves
                if (currentUserRole != "HR" && employee.UserId != currentUserId)
                {
                    return Forbid();
                }

                // Get the associated user to retrieve the email
                var user = await _userRepository.GetByIdAsync(employee.UserId);
                
                var employeeDto = new EmployeeDetailDto
                {
                    Id = employee.Id,
                    FirstName = employee.FirstName,
                    LastName = employee.LastName,
                    Position = employee.Position,
                    Department = employee.Department,
                    JoinDate = employee.JoinDate,
                    HasCompletedOnboarding = employee.HasCompletedOnboarding,
                    OnboardingProgress = employee.OnboardingProgress,
                    UserId = employee.UserId,
                    Phone = employee.Phone,
                    Address = employee.Address,
                    Email = user?.Email ?? string.Empty,  // Added Email from User entity
                    Tasks = employee.Tasks.Select(t => new TaskDto
                    {
                        Id = t.Id,
                        Title = t.Title,
                        Description = t.Description,
                        Category = t.Category,
                        Priority = t.Priority,
                        DueDate = t.DueDate,
                        Status = t.Status,
                        CreatedAt = t.CreatedAt,
                        CompletedAt = t.CompletedAt,
                        EmployeeId = t.EmployeeId,
                        EmployeeName = $"{employee.FirstName} {employee.LastName}",
                        CreatedById = t.CreatedById,
                        CreatedByName = t.CreatedBy?.Username ?? "System"
                    }).ToList(),
                    Documents = employee.Documents.Select(d => new DocumentDto
                    {
                        Id = d.Id,
                        Name = d.Name,
                        FileType = d.FileType,
                        FileSize = d.FileSize,
                        DocumentType = d.DocumentType,
                        Status = d.Status,
                        RejectionReason = d.RejectionReason,
                        UploadedAt = d.UploadedAt,
                        VerifiedAt = d.VerifiedAt,
                        EmployeeId = d.EmployeeId,
                        EmployeeName = $"{employee.FirstName} {employee.LastName}",
                        VerifiedById = d.VerifiedById,
                        VerifiedByName = d.VerifiedBy?.Username
                    }).ToList()
                };

                return Ok(employeeDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting employee with ID {Id}", id);
                return StatusCode(500, "An error occurred while retrieving the employee details.");
            }
        }

        // Get current employee
        [HttpGet("current")]
        public async Task<ActionResult<EmployeeDetailDto>> GetCurrentEmployee()
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var userId = int.Parse(userIdClaim.Value);
                var employee = await _employeeRepository.GetByUserIdAsync(userId);
                
                if (employee == null)
                {
                    return NotFound("Employee record not found");
                }

                // Use the detailed method to get all related data
                return await GetEmployee(employee.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting current employee");
                return StatusCode(500, "An error occurred while retrieving your employee details.");
            }
        }

        // Get basic employee list for task assignment - accessible to all authenticated users
        [HttpGet("for-tasks")]
        public async Task<ActionResult<IEnumerable<BasicEmployeeDto>>> GetEmployeesForTasks()
        {
            try
            {
                var employees = await _employeeRepository.GetAllAsync();
                var employeeDtos = employees.Select(e => new BasicEmployeeDto
                {
                    Id = e.Id,
                    FirstName = e.FirstName,
                    LastName = e.LastName,
                    Department = e.Department
                });

                return Ok(employeeDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving basic employee list for task assignment");
                return StatusCode(500, "An error occurred while retrieving employees.");
            }
        }

        // Get all users with HR role for contact information - accessible to all authenticated users
        [HttpGet("hr-contacts")]
        public async Task<ActionResult<IEnumerable<EmployeeDto>>> GetHRContacts()
        {
            try
            {
                _logger.LogInformation("Fetching all HR contacts");
                
                // Get all users with HR role
                var hrUsers = await _userRepository.GetUsersByRoleAsync("HR");
                var hrEmployees = new List<EmployeeDto>();
                
                foreach (var hrUser in hrUsers)
                {
                    // Get the employee record for this HR user
                    var employee = await _employeeRepository.GetByUserIdAsync(hrUser.Id);
                    
                    if (employee != null)
                    {
                        hrEmployees.Add(new EmployeeDto
                        {
                            Id = employee.Id,
                            FirstName = employee.FirstName,
                            LastName = employee.LastName,
                            Position = employee.Position,
                            Department = employee.Department,
                            Email = hrUser.Email,
                            Phone = employee.Phone,
                            Address = employee.Address
                        });
                    }
                }
                
                // If no HR employees found, add admin users as fallback
                if (!hrEmployees.Any())
                {
                    var adminUsers = await _userRepository.GetUsersByRoleAsync("admin");
                    
                    foreach (var adminUser in adminUsers)
                    {
                        // Get the employee record for this admin user if they exist
                        var employee = await _employeeRepository.GetByUserIdAsync(adminUser.Id);
                        
                        if (employee != null)
                        {
                            hrEmployees.Add(new EmployeeDto
                            {
                                Id = employee.Id,
                                FirstName = employee.FirstName,
                                LastName = employee.LastName,
                                Position = employee.Position,
                                Department = employee.Department,
                                Email = adminUser.Email,
                                Phone = employee.Phone,
                                Address = employee.Address
                            });
                        }
                    }
                }

                _logger.LogInformation("Returning {Count} HR contacts", hrEmployees.Count);
                return Ok(hrEmployees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting HR contacts");
                return StatusCode(500, "An error occurred while retrieving HR contacts.");
            }
        }

        // Update employee details (HR can update any employee, employee can only update themselves)
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEmployee(int id, UpdateEmployeeDto updateDto)
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

                var employee = await _employeeRepository.GetByIdAsync(id);
                if (employee == null)
                {
                    return NotFound("Employee not found");
                }

                // Only HR can update any employee. Regular employees can only update themselves
                if (currentUserRole != "HR" && employee.UserId != currentUserId)
                {
                    return Forbid();
                }

                // Update employee fields
                employee.FirstName = updateDto.FirstName;
                employee.LastName = updateDto.LastName;
                employee.Position = updateDto.Position;
                employee.Department = updateDto.Department;
                employee.JoinDate = updateDto.JoinDate;
                employee.Phone = updateDto.Phone;
                employee.Address = updateDto.Address;

                await _employeeRepository.UpdateAsync(employee);
                
                // Also update email in the associated User record
                if (!string.IsNullOrWhiteSpace(updateDto.Email))
                {
                    var user = await _userRepository.GetByIdAsync(employee.UserId);
                    if (user != null)
                    {
                        user.Email = updateDto.Email;
                        await _userRepository.UpdateAsync(user);
                        _logger.LogInformation("Updated email for user with ID {UserId}", user.Id);
                    }
                }
                
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating employee with ID {Id}", id);
                return StatusCode(500, "An error occurred while updating the employee.");
            }
        }

        // Create a new employee (HR only)
        [HttpPost]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<EmployeeDto>> CreateEmployee(CreateEmployeeDto createDto)
        {
            try
            {
                _logger.LogInformation("Creating new employee: {FirstName} {LastName}", createDto.FirstName, createDto.LastName);
                
                // Create user first
                var user = new User
                {
                    Username = createDto.Username,
                    Email = createDto.Email,
                    Role = "Employee"
                };
                
                // Generate password hash/salt
                _authHelper.CreatePasswordHash(createDto.Password, out byte[] passwordHash, out byte[] passwordSalt);
                user.PasswordHash = passwordHash;
                user.PasswordSalt = passwordSalt;
                
                // Save user to get ID
                await _userRepository.AddAsync(user);
                _logger.LogInformation("Created new user with ID: {Id}", user.Id);
                
                // Now create employee
                var employee = new Employee
                {
                    FirstName = createDto.FirstName,
                    LastName = createDto.LastName,
                    Position = createDto.Position,
                    Department = createDto.Department,
                    JoinDate = createDto.JoinDate,
                    UserId = user.Id,
                    Phone = createDto.Phone,
                    Address = createDto.Address,
                    HasCompletedOnboarding = false,
                    OnboardingProgress = 0.0
                };
                
                await _employeeRepository.AddAsync(employee);
                _logger.LogInformation("Created new employee with ID: {Id}", employee.Id);
                
                // Return the newly created employee
                var employeeDto = new EmployeeDto
                {
                    Id = employee.Id,
                    FirstName = employee.FirstName,
                    LastName = employee.LastName,
                    Position = employee.Position,
                    Department = employee.Department,
                    JoinDate = employee.JoinDate,
                    HasCompletedOnboarding = employee.HasCompletedOnboarding,
                    OnboardingProgress = employee.OnboardingProgress,
                    UserId = employee.UserId,
                    Phone = employee.Phone,
                    Address = employee.Address,
                    Email = user.Email
                };
                
                return CreatedAtAction(nameof(GetEmployee), new { id = employee.Id }, employeeDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating new employee");
                return StatusCode(500, "An error occurred while creating the employee.");
            }
        }

        // Delete an employee (HR only)
        [HttpDelete("{id}")]
        [Authorize(Roles = "HR")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            try
            {
                _logger.LogInformation("Attempting to delete employee with ID: {Id}", id);
                
                var employee = await _employeeRepository.GetByIdAsync(id);
                if (employee == null)
                {
                    _logger.LogWarning("Employee with ID {Id} not found for deletion", id);
                    return NotFound("Employee not found");
                }

                // Get the associated user record
                var userId = employee.UserId;
                var user = await _userRepository.GetByIdAsync(userId);
                
                // Delete the employee record first (maintains referential integrity)
                await _employeeRepository.DeleteAsync(employee.Id); // Fixed: passing the ID instead of the entity
                _logger.LogInformation("Employee record with ID {Id} deleted successfully", id);
                
                // Then delete the user record if it exists
                if (user != null)
                {
                    await _userRepository.DeleteAsync(user.Id); // Fixed: passing the ID instead of the entity
                    _logger.LogInformation("Associated user record with ID {UserId} deleted successfully", userId);
                }
                else
                {
                    _logger.LogWarning("No associated user record found for employee ID {Id}", id);
                }
                
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting employee with ID {Id}", id);
                return StatusCode(500, "An error occurred while deleting the employee.");
            }
        }
    }
}