using System.Text.Json.Serialization;

namespace EmployeeOnboarding.API.DTOs
{
    public class ProgressTrackerDto
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
        public int TotalTasks { get; set; }
        public int CompletedTasks { get; set; }
        public int PendingTasks { get; set; }
        public int OverdueTasks { get; set; }
        public int ProgressPercentage { get; set; }
        public DateTime LastUpdated { get; set; }
        public DateTime OnboardingStartDate { get; set; }
        public DateTime? OnboardingCompletedDate { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class ProgressSummaryDto
    {
        public int TotalEmployees { get; set; }
        public int OnboardingInProgress { get; set; }
        public int OnboardingCompleted { get; set; }
        public int OverdueTasksCount { get; set; }
        public List<ProgressTrackerDto> LatestProgress { get; set; } = new List<ProgressTrackerDto>();
    }
}