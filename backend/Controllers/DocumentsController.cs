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
    public class DocumentsController : ControllerBase
    {
        private readonly IEmployeeRepository _employeeRepository;
        private readonly IUserRepository _userRepository;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<DocumentsController> _logger;
        private readonly IProgressUpdateService _progressUpdateService;
        private readonly string _uploadDirectory;

        public DocumentsController(
            IEmployeeRepository employeeRepository,
            IUserRepository userRepository,
            IWebHostEnvironment environment,
            ILogger<DocumentsController> logger,
            IProgressUpdateService progressUpdateService)
        {
            _employeeRepository = employeeRepository;
            _userRepository = userRepository;
            _environment = environment;
            _logger = logger;
            _progressUpdateService = progressUpdateService;
            _uploadDirectory = Path.Combine(_environment.ContentRootPath, "Uploads");
            
            if (!Directory.Exists(_uploadDirectory))
            {
                Directory.CreateDirectory(_uploadDirectory);
            }
        }
        
        // Get all documents - HR only
        [HttpGet]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<IEnumerable<DocumentDto>>> GetAllDocuments()
        {
            try
            {
                var employees = await _employeeRepository.GetAllAsync();
                var documents = new List<DocumentDto>();
                
                foreach (var employee in employees)
                {
                    var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employee.Id);
                    if (employeeWithDetails != null)
                    {
                        var employeeDocs = employeeWithDetails.Documents.Select(d => new DocumentDto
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
                            EmployeeName = $"{employeeWithDetails.FirstName} {employeeWithDetails.LastName}",
                            VerifiedById = d.VerifiedById,
                            VerifiedByName = d.VerifiedBy?.Username
                        });
                        
                        documents.AddRange(employeeDocs);
                    }
                }
                
                return Ok(documents);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting all documents");
                return StatusCode(500, "An error occurred while retrieving documents.");
            }
        }
        
        // Get documents by employee ID
        [HttpGet("employee/{employeeId}")]
        public async Task<ActionResult<IEnumerable<DocumentDto>>> GetDocumentsByEmployee(int employeeId)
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
                
                // For non-HR users, make sure they can only access their own documents
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != employeeId)
                    {
                        return Forbid();
                    }
                }

                var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employeeId);
                if (employeeWithDetails == null)
                {
                    return NotFound("Employee not found");
                }
                
                var documents = employeeWithDetails.Documents.Select(d => new DocumentDto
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
                    EmployeeName = $"{employeeWithDetails.FirstName} {employeeWithDetails.LastName}",
                    VerifiedById = d.VerifiedById,
                    VerifiedByName = d.VerifiedBy?.Username
                });
                
                return Ok(documents);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting documents for employee ID {EmployeeId}", employeeId);
                return StatusCode(500, "An error occurred while retrieving documents.");
            }
        }
        
        // Get documents for current employee
        [HttpGet("my-documents")]
        public async Task<ActionResult<IEnumerable<DocumentDto>>> GetMyDocuments()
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

                return await GetDocumentsByEmployee(employee.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting documents for current employee");
                return StatusCode(500, "An error occurred while retrieving your documents.");
            }
        }

        // Upload a document
        [HttpPost("upload")]
        public async Task<ActionResult<DocumentDto>> UploadDocument([FromForm] UploadDocumentDto uploadDto, IFormFile file)
        {
            try
            {
                _logger.LogInformation("Starting document upload process");
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
                
                // Verify that the employee exists
                var employee = await _employeeRepository.GetByIdAsync(uploadDto.EmployeeId);
                if (employee == null)
                {
                    return NotFound("Employee not found");
                }
                
                // If not HR, make sure they can only upload documents for themselves
                if (currentUserRole != "HR")
                {
                    var currentEmployee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (currentEmployee == null || currentEmployee.Id != uploadDto.EmployeeId)
                    {
                        return Forbid();
                    }
                }
                
                if (file == null || file.Length == 0)
                {
                    return BadRequest("No file was uploaded");
                }
                
                _logger.LogInformation("File validation passed, preparing to save file. Size: {Size} bytes", file.Length);
                
                // Create a unique file name to avoid collisions
                var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                
                // Use a standardized format for blob storage path reference
                var filePath = $"DB_STORAGE_{uploadDto.EmployeeId}_{uniqueFileName}";
                
                // Read file data into a byte array for BLOB storage
                byte[] fileData;
                using (var memoryStream = new MemoryStream())
                {
                    await file.CopyToAsync(memoryStream);
                    fileData = memoryStream.ToArray();
                    _logger.LogInformation("File read into memory, size: {Size} bytes", fileData.Length);
                }
                
                // Create document record
                var document = new Document
                {
                    Name = uploadDto.Name,
                    FilePath = filePath, // Keep for reference only
                    FileType = fileExtension.Substring(1), // Remove the dot
                    FileSize = file.Length,
                    FileData = fileData, // Always store as blob
                    DocumentType = uploadDto.DocumentType,
                    Status = "Pending",
                    UploadedAt = DateTime.UtcNow,
                    EmployeeId = uploadDto.EmployeeId
                };
                
                // Save to database through employee repository
                var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(uploadDto.EmployeeId);
                if (employeeWithDetails == null)
                {
                    return NotFound("Employee not found");
                }
                
                employeeWithDetails.Documents.Add(document);
                await _employeeRepository.UpdateAsync(employeeWithDetails);
                _logger.LogInformation("Document with ID {Id} saved successfully to database", document.Id);
                
                var documentDto = new DocumentDto
                {
                    Id = document.Id,
                    Name = document.Name,
                    FileType = document.FileType,
                    FileSize = document.FileSize,
                    DocumentType = document.DocumentType,
                    Status = document.Status,
                    UploadedAt = document.UploadedAt,
                    EmployeeId = document.EmployeeId,
                    EmployeeName = $"{employeeWithDetails.FirstName} {employeeWithDetails.LastName}"
                };

                // Queue progress update after document upload
                _progressUpdateService.QueueProgressUpdate(uploadDto.EmployeeId);
                
                return CreatedAtAction(nameof(GetDocument), new { id = document.Id }, documentDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading document");
                return StatusCode(500, "An error occurred while uploading the document.");
            }
        }
        
        // Get document by ID
        [HttpGet("{id}")]
        public async Task<ActionResult<DocumentDto>> GetDocument(int id)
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
                
                // Find the document by iterating through all employees
                var employees = await _employeeRepository.GetAllAsync();
                Document? document = null;
                Employee? documentOwner = null;
                
                foreach (var employee in employees)
                {
                    var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employee.Id);
                    if (employeeWithDetails != null)
                    {
                        document = employeeWithDetails.Documents.FirstOrDefault(d => d.Id == id);
                        if (document != null)
                        {
                            documentOwner = employeeWithDetails;
                            break;
                        }
                    }
                }
                
                if (document == null || documentOwner == null)
                {
                    return NotFound("Document not found");
                }
                
                // If not HR, check if document belongs to current user
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != document.EmployeeId)
                    {
                        return Forbid();
                    }
                }
                
                var verifiedByUser = document.VerifiedById.HasValue 
                    ? await _userRepository.GetByIdAsync(document.VerifiedById.Value) 
                    : null;
                
                var documentDto = new DocumentDto
                {
                    Id = document.Id,
                    Name = document.Name,
                    FileType = document.FileType,
                    FileSize = document.FileSize,
                    DocumentType = document.DocumentType,
                    Status = document.Status,
                    RejectionReason = document.RejectionReason,
                    UploadedAt = document.UploadedAt,
                    VerifiedAt = document.VerifiedAt,
                    EmployeeId = document.EmployeeId,
                    EmployeeName = $"{documentOwner.FirstName} {documentOwner.LastName}",
                    VerifiedById = document.VerifiedById,
                    VerifiedByName = verifiedByUser?.Username
                };
                
                return Ok(documentDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting document with ID {Id}", id);
                return StatusCode(500, "An error occurred while retrieving the document.");
            }
        }
        
        // Verify document status - HR only
        [HttpPut("{id}/verify")]
        [Authorize(Roles = "HR")]
        public async Task<IActionResult> VerifyDocument(int id, VerifyDocumentDto verifyDto)
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                
                // Find the document
                var employees = await _employeeRepository.GetAllAsync();
                Document? document = null;
                Employee? documentOwner = null;
                
                foreach (var employee in employees)
                {
                    var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employee.Id);
                    if (employeeWithDetails != null)
                    {
                        document = employeeWithDetails.Documents.FirstOrDefault(d => d.Id == id);
                        if (document != null)
                        {
                            documentOwner = employeeWithDetails;
                            break;
                        }
                    }
                }
                
                if (document == null || documentOwner == null)
                {
                    return NotFound("Document not found");
                }
                
                // Update document status
                document.Status = verifyDto.Status;
                if (verifyDto.Status == "Verified")
                {
                    document.RejectionReason = null;
                    document.VerifiedAt = DateTime.UtcNow;
                    document.VerifiedById = currentUserId;
                }
                else if (verifyDto.Status == "Rejected")
                {
                    document.RejectionReason = verifyDto.RejectionReason;
                    document.VerifiedAt = null;
                    document.VerifiedById = null;
                }
                
                await _employeeRepository.UpdateAsync(documentOwner);

                // Queue progress update after document verification
                _progressUpdateService.QueueProgressUpdate(document.EmployeeId);
                
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error verifying document with ID {Id}", id);
                return StatusCode(500, "An error occurred while verifying the document.");
            }
        }
        
        // Download document
        [HttpGet("{id}/download")]
        public async Task<IActionResult> DownloadDocument(int id)
        {
            try
            {
                _logger.LogInformation("Document download requested for ID: {Id}", id);
                var userIdClaim = User.FindFirst("UserId");
                if (userIdClaim == null)
                {
                    return Unauthorized("User ID claim not found");
                }

                var currentUserId = int.Parse(userIdClaim.Value);
                var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
                
                // Find the document by iterating through all employees
                var employees = await _employeeRepository.GetAllAsync();
                Document? document = null;
                
                foreach (var employee in employees)
                {
                    var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employee.Id);
                    if (employeeWithDetails != null)
                    {
                        document = employeeWithDetails.Documents.FirstOrDefault(d => d.Id == id);
                        if (document != null)
                        {
                            break;
                        }
                    }
                }
                
                if (document == null)
                {
                    _logger.LogWarning("Document with ID {Id} not found", id);
                    return NotFound("Document not found");
                }
                
                // If not HR, check if document belongs to current user
                if (currentUserRole != "HR")
                {
                    var employee = await _employeeRepository.GetByUserIdAsync(currentUserId);
                    if (employee == null || employee.Id != document.EmployeeId)
                    {
                        _logger.LogWarning("Unauthorized access attempt to document {Id} by user {UserId}", id, currentUserId);
                        return Forbid();
                    }
                }
                
                // Check if we have file data in the database
                if (document.FileData != null && document.FileData.Length > 0)
                {
                    _logger.LogInformation("Serving document {Id} from blob storage, size: {Size} bytes", id, document.FileData.Length);
                    // If file data is available in the database, use it
                    var memory = new MemoryStream(document.FileData);
                    memory.Position = 0;
                    return File(memory, GetContentType(document.FileType), document.Name);
                }
                else if (document.FilePath.StartsWith("DB_STORAGE_"))
                {
                    // This should not happen - we have a DB_STORAGE path but no blob data
                    _logger.LogError("Document {Id} has DB_STORAGE prefix but no blob data", id);
                    return StatusCode(500, "Document data is corrupted or missing");
                }
                else if (System.IO.File.Exists(document.FilePath))
                {
                    _logger.LogInformation("Serving document {Id} from file system: {Path}", id, document.FilePath);
                    // Legacy support for files stored on disk
                    var memory = new MemoryStream();
                    using (var stream = new FileStream(document.FilePath, FileMode.Open))
                    {
                        await stream.CopyToAsync(memory);
                    }
                    memory.Position = 0;
                    
                    // Consider migrating this file to blob storage for future use
                    return File(memory, GetContentType(document.FileType), document.Name);
                }
                else
                {
                    _logger.LogWarning("Document {Id} file not found at path: {Path}", id, document.FilePath);
                    return NotFound("Document file not found");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error downloading document with ID {Id}", id);
                return StatusCode(500, "An error occurred while downloading the document.");
            }
        }
        
        // Delete document - HR only
        [HttpDelete("{id}")]
        [Authorize(Roles = "HR")]
        public async Task<IActionResult> DeleteDocument(int id)
        {
            try
            {
                // Find the document by iterating through all employees
                var employees = await _employeeRepository.GetAllAsync();
                Document? document = null;
                Employee? documentOwner = null;
                
                foreach (var employee in employees)
                {
                    var employeeWithDetails = await _employeeRepository.GetEmployeeWithDetailsAsync(employee.Id);
                    if (employeeWithDetails != null)
                    {
                        document = employeeWithDetails.Documents.FirstOrDefault(d => d.Id == id);
                        if (document != null)
                        {
                            documentOwner = employeeWithDetails;
                            break;
                        }
                    }
                }
                
                if (document == null || documentOwner == null)
                {
                    return NotFound("Document not found");
                }
                
                // Delete the file from disk if it's not stored as BLOB
                if (!document.FilePath.StartsWith("DB_STORAGE_") && System.IO.File.Exists(document.FilePath))
                {
                    System.IO.File.Delete(document.FilePath);
                }
                
                // Remove from collection
                documentOwner.Documents.Remove(document);
                await _employeeRepository.UpdateAsync(documentOwner);
                
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting document with ID {Id}", id);
                return StatusCode(500, "An error occurred while deleting the document.");
            }
        }
        
        private string GetContentType(string fileExtension)
        {
            switch (fileExtension.ToLower())
            {
                case "pdf":
                    return "application/pdf";
                case "jpg":
                case "jpeg":
                    return "image/jpeg";
                case "png":
                    return "image/png";
                case "doc":
                    return "application/msword";
                case "docx":
                    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                case "xls":
                    return "application/vnd.ms-excel";
                case "xlsx":
                    return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                case "txt":
                    return "text/plain";
                default:
                    return "application/octet-stream";
            }
        }
    }
}