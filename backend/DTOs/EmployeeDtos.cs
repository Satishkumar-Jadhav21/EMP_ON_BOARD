namespace EmployeeOnboarding.API.DTOs
{
    public class EmployeeDto
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string FullName => $"{FirstName} {LastName}";
        public string? Position { get; set; }
        public string? Department { get; set; }
        public DateTime JoinDate { get; set; }
        public bool HasCompletedOnboarding { get; set; }
        public double OnboardingProgress { get; set; }
        public int UserId { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string Email { get; set; } = string.Empty;
    }

    public class EmployeeDetailDto : EmployeeDto
    {
        public List<TaskDto> Tasks { get; set; } = new List<TaskDto>();
        public List<DocumentDto> Documents { get; set; } = new List<DocumentDto>();
    }

    public class BasicEmployeeDto
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string FullName => $"{FirstName} {LastName}";
        public string? Department { get; set; }
    }

    public class CreateEmployeeDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? Position { get; set; }
        public string? Department { get; set; }
        public DateTime JoinDate { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Address { get; set; }
    }

    public class UpdateEmployeeDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? Position { get; set; }
        public string? Department { get; set; }
        public DateTime JoinDate { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string Email { get; set; } = string.Empty;
    }
}