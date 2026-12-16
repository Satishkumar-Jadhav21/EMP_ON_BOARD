using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeOnboarding.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Employee> Employees { get; set; }
        public DbSet<OnboardingTask> Tasks { get; set; }
        public DbSet<Document> Documents { get; set; }
        public DbSet<ProgressTracker> ProgressTrackers { get; set; }
        public DbSet<RegistrationRequest> RegistrationRequests { get; set; }
        public DbSet<Message> Messages { get; set; }
        
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Configure relationships
            modelBuilder.Entity<User>()
                .HasOne(u => u.Employee)
                .WithOne(e => e.User)
                .HasForeignKey<Employee>(e => e.UserId);
            
            modelBuilder.Entity<Employee>()
                .HasMany(e => e.Tasks)
                .WithOne(t => t.Employee)
                .HasForeignKey(t => t.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
            
            modelBuilder.Entity<Employee>()
                .HasMany(e => e.Documents)
                .WithOne(d => d.Employee)
                .HasForeignKey(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);
                
            modelBuilder.Entity<Employee>()
                .HasOne(e => e.ProgressTracker)
                .WithOne(p => p.Employee)
                .HasForeignKey<ProgressTracker>(p => p.EmployeeId)
                .OnDelete(DeleteBehavior.Cascade);
                
            modelBuilder.Entity<Employee>()
                .HasMany(e => e.Messages)
                .WithOne(m => m.Employee)
                .HasForeignKey(m => m.EmployeeId)
                .OnDelete(DeleteBehavior.Cascade);
                
            // Seed admin user
            modelBuilder.Entity<User>().HasData(
                new User 
                { 
                    Id = 1, 
                    Username = "admin", 
                    Email = "admin@company.com",
                    Role = "HR",
                    // Password hash and salt will be updated in Migrations
                    PasswordHash = new byte[64],
                    PasswordSalt = new byte[128],
                    CreatedAt = new DateTime(2023, 1, 1)
                }
            );
        }
    }
}