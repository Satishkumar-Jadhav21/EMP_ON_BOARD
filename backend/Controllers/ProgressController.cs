using EmployeeOnboarding.API.DTOs;
using EmployeeOnboarding.API.Models;
using EmployeeOnboarding.API.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeOnboarding.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ProgressController : ControllerBase
    {
        private readonly IProgressTrackerRepository _progressRepository;
        private readonly IEmployeeRepository _employeeRepository;
        private readonly ITaskRepository _taskRepository;
        private readonly ILogger<ProgressController> _logger;

        public ProgressController(
            IProgressTrackerRepository progressRepository,
            IEmployeeRepository employeeRepository,
            ITaskRepository taskRepository,
            ILogger<ProgressController> logger)
        {
            _progressRepository = progressRepository;
            _employeeRepository = employeeRepository;
            _taskRepository = taskRepository;
            _logger = logger;
        }

        [HttpGet]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<ProgressTrackerDto>>> GetAll()
        {
            try
            {
                var progressTrackers = await _progressRepository.GetAllWithEmployeeDetailsAsync();
                
                if (progressTrackers == null)
                {
                    _logger.LogWarning("No progress trackers returned from repository in GetAll");
                    return Ok(new List<ProgressTrackerDto>());
                }
                
                var progressDtos = progressTrackers
                    .Where(p => p.Employee != null)
                    .Select(p => new ProgressTrackerDto
                    {
                        Id = p.Id,
                        EmployeeId = p.EmployeeId,
                        EmployeeName = $"{p.Employee.FirstName} {p.Employee.LastName}",
                        TotalTasks = p.TotalTasks,
                        CompletedTasks = p.CompletedTasks,
                        PendingTasks = p.PendingTasks,
                        OverdueTasks = p.OverdueTasks,
                        ProgressPercentage = p.ProgressPercentage,
                        LastUpdated = p.LastUpdated,
                        OnboardingStartDate = p.OnboardingStartDate,
                        OnboardingCompletedDate = p.OnboardingCompletedDate,
                        Status = p.Status ?? "Unknown"
                    }).ToList();
                
                return Ok(progressDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving progress trackers");
                return StatusCode(500, "An error occurred while retrieving progress data");
            }
        }

        [HttpGet("employee/{employeeId}")]
        public async Task<ActionResult<ProgressTrackerDto>> GetByEmployeeId(int employeeId)
        {
            try
            {
                // First ensure the progress is up to date
                await _progressRepository.UpdateProgressAsync(employeeId);
                
                var progress = await _progressRepository.GetByEmployeeIdAsync(employeeId);
                if (progress == null)
                {
                    return NotFound($"Progress tracker for employee ID {employeeId} not found");
                }
                
                var progressDto = new ProgressTrackerDto
                {
                    Id = progress.Id,
                    EmployeeId = progress.EmployeeId,
                    EmployeeName = $"{progress.Employee.FirstName} {progress.Employee.LastName}",
                    TotalTasks = progress.TotalTasks,
                    CompletedTasks = progress.CompletedTasks,
                    PendingTasks = progress.PendingTasks,
                    OverdueTasks = progress.OverdueTasks,
                    ProgressPercentage = progress.ProgressPercentage,
                    LastUpdated = progress.LastUpdated,
                    OnboardingStartDate = progress.OnboardingStartDate,
                    OnboardingCompletedDate = progress.OnboardingCompletedDate,
                    Status = progress.Status
                };
                
                return Ok(progressDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error retrieving progress tracker for employee {employeeId}");
                return StatusCode(500, "An error occurred while retrieving progress data");
            }
        }

        [HttpGet("summary")]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<ProgressSummaryDto>> GetSummary()
        {
            try
            {
                var allProgress = await _progressRepository.GetAllWithEmployeeDetailsAsync();
                var allEmployees = await _employeeRepository.GetAllAsync();
                
                // Ensure we have valid data before proceeding
                if (allProgress == null)
                {
                    _logger.LogWarning("No progress trackers returned from repository");
                    allProgress = new List<ProgressTracker>();
                }
                
                if (allEmployees == null)
                {
                    _logger.LogWarning("No employees returned from repository");
                    allEmployees = new List<Employee>();
                }

                var summary = new ProgressSummaryDto
                {
                    TotalEmployees = allEmployees.Count(),
                    OnboardingInProgress = allProgress.Count(p => p.Status == "In Progress"),
                    OnboardingCompleted = allProgress.Count(p => p.Status == "Completed"),
                    OverdueTasksCount = allProgress.Sum(p => p.OverdueTasks),
                    LatestProgress = allProgress
                        .Where(p => p.Employee != null) // Filter out any records with null Employee
                        .OrderByDescending(p => p.LastUpdated)
                        .Take(5)
                        .Select(p => new ProgressTrackerDto
                        {
                            Id = p.Id,
                            EmployeeId = p.EmployeeId,
                            EmployeeName = p.Employee != null ? $"{p.Employee.FirstName} {p.Employee.LastName}" : "Unknown Employee",
                            ProgressPercentage = p.ProgressPercentage,
                            Status = p.Status ?? "Unknown",
                            LastUpdated = p.LastUpdated
                        })
                        .ToList()
                };
                
                return Ok(summary);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving progress summary");
                return StatusCode(500, "An error occurred while retrieving progress summary");
            }
        }

        [HttpPost("refresh/{employeeId}")]
        public async Task<IActionResult> RefreshProgress(int employeeId)
        {
            try
            {
                var result = await _progressRepository.UpdateProgressAsync(employeeId);
                if (!result)
                {
                    return NotFound($"Employee with ID {employeeId} not found");
                }
                
                return Ok(new { message = "Progress updated successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error updating progress for employee {employeeId}");
                return StatusCode(500, "An error occurred while updating progress");
            }
        }
    }
}