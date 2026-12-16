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
    public class TasksController : ControllerBase
    {
        private readonly ITaskRepository _taskRepository;
        private readonly IEmployeeRepository _employeeRepository;
        private readonly IProgressTrackerRepository _progressRepository;
        private readonly IProgressUpdateService _progressUpdateService;
        private readonly ILogger<TasksController> _logger;

        public TasksController(
            ITaskRepository taskRepository,
            IEmployeeRepository employeeRepository,
            IProgressTrackerRepository progressRepository,
            IProgressUpdateService progressUpdateService,
            ILogger<TasksController> logger)
        {
            _taskRepository = taskRepository;
            _employeeRepository = employeeRepository;
            _progressRepository = progressRepository;
            _progressUpdateService = progressUpdateService;
            _logger = logger;
        }

        // Get all tasks - HR only
        [HttpGet]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetAllTasks()
        {
            try
            {
                var tasks = await _taskRepository.GetAllAsync();
                var taskDtos = tasks.Select(t => new TaskDto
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
                    EmployeeName = $"{t.Employee?.FirstName} {t.Employee?.LastName}",
                    CreatedById = t.CreatedById,
                    CreatedByName = t.CreatedBy?.Username ?? "System"
                });

                return Ok(taskDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting all tasks");
                return StatusCode(500, "An error occurred while retrieving tasks.");
            }
        }

        // Get tasks by employee ID
        [HttpGet("employee/{employeeId}")]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetTasksByEmployee(int employeeId)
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
                
                // For non-HR users, make sure they can only access their own tasks
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != employeeId)
                    {
                        return Forbid();
                    }
                }

                var tasks = await _taskRepository.GetTasksByEmployeeIdAsync(employeeId);
                var taskDtos = tasks.Select(t => new TaskDto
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
                    EmployeeName = $"{t.Employee?.FirstName} {t.Employee?.LastName}",
                    CreatedById = t.CreatedById,
                    CreatedByName = t.CreatedBy?.Username ?? "System"
                });

                return Ok(taskDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting tasks for employee ID {EmployeeId}", employeeId);
                return StatusCode(500, "An error occurred while retrieving tasks.");
            }
        }

        // Get tasks for current employee
        [HttpGet("my-tasks")]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetMyTasks()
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

                return await GetTasksByEmployee(employee.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting tasks for current employee");
                return StatusCode(500, "An error occurred while retrieving your tasks.");
            }
        }

        // Create a new task - HR only
        [HttpPost]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<TaskDto>> CreateTask(CreateTaskDto createTaskDto)
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                
                var employee = await _employeeRepository.GetByIdAsync(createTaskDto.EmployeeId);
                if (employee == null)
                {
                    return NotFound("Employee not found");
                }

                var task = new OnboardingTask
                {
                    Title = createTaskDto.Title,
                    Description = createTaskDto.Description,
                    Category = createTaskDto.Category,
                    Priority = createTaskDto.Priority,
                    DueDate = createTaskDto.DueDate,
                    CreatedAt = DateTime.UtcNow,
                    Status = "Pending",
                    EmployeeId = createTaskDto.EmployeeId,
                    CreatedById = currentUserId
                };

                await _taskRepository.AddAsync(task);

                // Update progress tracker
                _progressUpdateService.QueueProgressUpdate(task.EmployeeId);

                var createdTask = await _taskRepository.GetByIdAsync(task.Id);
                
                var taskDto = new TaskDto
                {
                    Id = createdTask!.Id,
                    Title = createdTask.Title,
                    Description = createdTask.Description,
                    Category = createdTask.Category,
                    Priority = createdTask.Priority,
                    DueDate = createdTask.DueDate,
                    Status = createdTask.Status,
                    CreatedAt = createdTask.CreatedAt,
                    CompletedAt = createdTask.CompletedAt,
                    EmployeeId = createdTask.EmployeeId,
                    EmployeeName = $"{createdTask.Employee?.FirstName} {createdTask.Employee?.LastName}",
                    CreatedById = createdTask.CreatedById,
                    CreatedByName = createdTask.CreatedBy?.Username ?? "System"
                };

                return CreatedAtAction(nameof(GetTask), new { id = task.Id }, taskDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating task");
                return StatusCode(500, "An error occurred while creating the task.");
            }
        }

        // Get task by ID
        [HttpGet("{id}")]
        public async Task<ActionResult<TaskDto>> GetTask(int id)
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

                var task = await _taskRepository.GetByIdAsync(id);
                if (task == null)
                {
                    return NotFound("Task not found");
                }

                // If not HR, check if task belongs to current user
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != task.EmployeeId)
                    {
                        return Forbid();
                    }
                }

                var taskDto = new TaskDto
                {
                    Id = task.Id,
                    Title = task.Title,
                    Description = task.Description,
                    Category = task.Category,
                    Priority = task.Priority,
                    DueDate = task.DueDate,
                    Status = task.Status,
                    CreatedAt = task.CreatedAt,
                    CompletedAt = task.CompletedAt,
                    EmployeeId = task.EmployeeId,
                    EmployeeName = $"{task.Employee?.FirstName} {task.Employee?.LastName}",
                    CreatedById = task.CreatedById,
                    CreatedByName = task.CreatedBy?.Username ?? "System"
                };

                return Ok(taskDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting task with ID {Id}", id);
                return StatusCode(500, "An error occurred while retrieving the task.");
            }
        }

        // Update task - HR can update any task, employee can only update status
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTask(int id, UpdateTaskDto updateTaskDto)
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

                var task = await _taskRepository.GetByIdAsync(id);
                if (task == null)
                {
                    return NotFound("Task not found");
                }

                // Only HR can update task details
                if (currentUserRole != "HR")
                {
                    return Forbid();
                }

                task.Title = updateTaskDto.Title;
                task.Description = updateTaskDto.Description;
                task.Category = updateTaskDto.Category;
                task.Priority = updateTaskDto.Priority;
                task.DueDate = updateTaskDto.DueDate;
                task.Status = updateTaskDto.Status;
                
                if (task.Status == "Completed" && !task.CompletedAt.HasValue)
                {
                    task.CompletedAt = DateTime.UtcNow;
                }
                else if (task.Status != "Completed")
                {
                    task.CompletedAt = null;
                }

                await _taskRepository.UpdateAsync(task);

                // Update progress tracker
                _progressUpdateService.QueueProgressUpdate(task.EmployeeId);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating task with ID {Id}", id);
                return StatusCode(500, "An error occurred while updating the task.");
            }
        }

        // Update task status - Both employee and HR can update status
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateTaskStatus(int id, UpdateTaskStatusDto updateStatusDto)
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

                _logger.LogInformation($"Updating status for task {id} to {updateStatusDto.Status}");
                var stopwatch = System.Diagnostics.Stopwatch.StartNew();

                var task = await _taskRepository.GetByIdAsync(id);
                if (task == null)
                {
                    return NotFound("Task not found");
                }

                // If not HR, check if task belongs to current user
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != task.EmployeeId)
                    {
                        return Forbid();
                    }
                }

                // No change in status, return early
                if (task.Status == updateStatusDto.Status)
                {
                    return NoContent();
                }

                task.Status = updateStatusDto.Status;
                if (task.Status == "Completed" && !task.CompletedAt.HasValue)
                {
                    task.CompletedAt = DateTime.UtcNow;
                }
                else if (task.Status != "Completed")
                {
                    task.CompletedAt = null;
                }

                await _taskRepository.UpdateAsync(task);

                // Queue the progress update using our background service
                _progressUpdateService.QueueProgressUpdate(task.EmployeeId);

                stopwatch.Stop();
                _logger.LogInformation($"Status update for task {id} completed in {stopwatch.ElapsedMilliseconds}ms");

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating status for task with ID {Id}", id);
                return StatusCode(500, "An error occurred while updating the task status.");
            }
        }

        // Delete task - HR only
        [HttpDelete("{id}")]
        [Authorize(Roles = "HR")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            try
            {
                var task = await _taskRepository.GetByIdAsync(id);
                if (task == null)
                {
                    return NotFound("Task not found");
                }

                var employeeId = task.EmployeeId;
                await _taskRepository.DeleteAsync(id);

                // Update progress tracker
                _progressUpdateService.QueueProgressUpdate(employeeId);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting task with ID {Id}", id);
                return StatusCode(500, "An error occurred while deleting the task.");
            }
        }
    }
}