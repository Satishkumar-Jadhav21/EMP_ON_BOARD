using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using EmployeeOnboarding.API.Repositories;
using EmployeeOnboarding.API.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configure logging
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

// Configure Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Employee Onboarding API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Add Email Settings
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));
builder.Services.AddTransient<IEmailService, EmailService>();

// Add MySQL database connection
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrEmpty(connectionString))
{
    throw new InvalidOperationException("Database connection string is not configured.");
}

builder.Services.AddDbContext<ApplicationDbContext>((serviceProvider, options) =>
{
    var logger = serviceProvider.GetRequiredService<ILogger<ApplicationDbContext>>();
    
    options.UseMySql(
        connectionString,
        ServerVersion.AutoDetect(connectionString),
        mysqlOptions =>
        {
            mysqlOptions.EnableRetryOnFailure(
                maxRetryCount: 5,
                maxRetryDelay: TimeSpan.FromSeconds(10),
                errorNumbersToAdd: null
            );
        }
    );
});

// Register repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IEmployeeRepository, EmployeeRepository>();
builder.Services.AddScoped<ITaskRepository, TaskRepository>();
builder.Services.AddScoped<IProgressTrackerRepository, ProgressTrackerRepository>();
builder.Services.AddScoped<IRegistrationRepository, RegistrationRepository>();

// Register services
builder.Services.AddScoped<AuthHelper>();
// Register the APY Hub Resume Parser Service
builder.Services.AddScoped<IResumeParserService, ApyHubResumeParserService>();

// Register the progress update background service
builder.Services.AddHostedService<ProgressUpdateService>();
builder.Services.Configure<HostOptions>(options =>
    options.BackgroundServiceExceptionBehavior = BackgroundServiceExceptionBehavior.Ignore);
// Register as singleton with the interface
builder.Services.AddSingleton<IProgressUpdateService>(provider => 
    provider.GetRequiredService<ProgressUpdateService>());
builder.Services.AddSingleton<ProgressUpdateService>();

// Add JWT Authentication
var jwtKey = builder.Configuration.GetSection("AppSettings:Token").Value;
if (string.IsNullOrEmpty(jwtKey))
{
    throw new InvalidOperationException("JWT Token key is not configured");
}

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

// Add CORS policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    
    // Create and seed the database with better error handling
    try
    {
        using (var scope = app.Services.CreateScope())
        {
            var services = scope.ServiceProvider;
            var logger = services.GetRequiredService<ILogger<Program>>();
            var context = services.GetRequiredService<ApplicationDbContext>();

            logger.LogInformation("Attempting to ensure database exists and is up-to-date...");
            
            // Test database connection first
            try
            {
                logger.LogInformation("Attempting to connect to MySQL server...");
                if (!context.Database.CanConnect())
                {
                    logger.LogError("Cannot connect to the database even though no exception was thrown.");
                    throw new InvalidOperationException("Cannot establish connection to MySQL database.");
                }
                logger.LogInformation("Successfully connected to the database.");
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to connect to the database. Please check if MySQL is running and the connection string is correct.");
                Console.WriteLine("DATABASE CONNECTION ERROR: " + ex.Message);
                if (ex.InnerException != null)
                {
                    Console.WriteLine("Inner exception: " + ex.InnerException.Message);
                }
                throw; // Rethrow to prevent application start with invalid database
            }

            // Create/migrate database
            context.Database.EnsureCreated();
            logger.LogInformation("Database schema is up-to-date.");
            
            // Seed admin user if not exists
            if (!context.Users.Any())
            {
                logger.LogInformation("Seeding admin user...");
                
                var authHelper = services.GetRequiredService<AuthHelper>();
                authHelper.CreatePasswordHash("admin123", out byte[] passwordHash, out byte[] passwordSalt);
                
                var admin = new User
                {
                    Username = "admin",
                    Email = "admin@company.com",
                    PasswordHash = passwordHash,
                    PasswordSalt = passwordSalt,
                    Role = "HR",
                    CreatedAt = DateTime.UtcNow
                };
                
                context.Users.Add(admin);
                context.SaveChanges();
                
                // Create an HR employee record for the admin
                var hrEmployee = new Employee
                {
                    FirstName = "Admin",
                    LastName = "User",
                    Position = "HR Manager",
                    Department = "Human Resources",
                    JoinDate = DateTime.UtcNow,
                    UserId = admin.Id
                };
                
                context.Employees.Add(hrEmployee);
                context.SaveChanges();
                
                logger.LogInformation("Successfully seeded admin user and HR employee record.");
            }
        }
    }
    catch (Exception ex)
    {
        var logger = app.Services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while initializing the database. Application startup will be aborted.");
        throw; // Prevent application from starting with database issues
    }
}

// Temporary code to add FileData column if it doesn't exist
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    try
    {
        // Check if FileData column exists in Documents table
        bool fileDataColumnExists = false;
        try
        {
            // Attempt to query FileData column to check if it exists
            var testQuery = dbContext.Database.ExecuteSqlRaw(
                "SELECT FileData FROM Documents LIMIT 1");
            fileDataColumnExists = true;
        }
        catch
        {
            fileDataColumnExists = false;
        }

        // Add FileData column if it doesn't exist
        if (!fileDataColumnExists)
        {
            Console.WriteLine("Adding FileData column to Documents table...");
            dbContext.Database.ExecuteSqlRaw(
                "ALTER TABLE Documents ADD COLUMN FileData LONGBLOB NULL");
            Console.WriteLine("FileData column added successfully!");
        }
        else
        {
            Console.WriteLine("FileData column already exists in Documents table.");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error checking/adding FileData column: {ex.Message}");
    }
}

// Add token parameter support for document downloads
app.Use(async (context, next) =>
{
    // Check if it's a document download request and has a token parameter
    if (context.Request.Path.StartsWithSegments("/api/documents") && 
        context.Request.Path.Value?.Contains("/download") == true &&
        context.Request.Query.ContainsKey("token"))
    {
        // Extract token from query parameter
        var token = context.Request.Query["token"].ToString();
        if (!string.IsNullOrEmpty(token))
        {
            // Add the Authorization header with the Bearer token if it doesn't already exist
            if (!context.Request.Headers.ContainsKey("Authorization"))
            {
                context.Request.Headers.Append("Authorization", $"Bearer {token}");
            }
        }
    }
    
    await next();
});

// Use CORS before Authentication middleware
app.UseCors("AllowAll");

// Comment out HTTPS redirection to prevent connection issues
// app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
