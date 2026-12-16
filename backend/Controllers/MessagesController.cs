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
    public class MessagesController : ControllerBase
    {
        private readonly IMessageRepository _messageRepository;
        private readonly IEmployeeRepository _employeeRepository;
        
        public MessagesController(IMessageRepository messageRepository, IEmployeeRepository employeeRepository)
        {
            _messageRepository = messageRepository;
            _employeeRepository = employeeRepository;
        }
        
        // GET: api/Messages/employee/5
        [HttpGet("employee/{employeeId}")]
        public async Task<ActionResult<IEnumerable<MessageDto>>> GetEmployeeMessages(int employeeId)
        {
            // Check if the current user is HR or the employee themselves
            if (User.FindFirst("Role")?.Value != "HR" && User.FindFirst("EmployeeId")?.Value != employeeId.ToString())
            {
                return Forbid();
            }
            
            var messages = await _messageRepository.GetMessagesByEmployeeIdAsync(employeeId);
            var employee = await _employeeRepository.GetByIdAsync(employeeId);
            
            if (employee == null)
            {
                return NotFound();
            }
            
            var messageDtos = messages.Select(m => new MessageDto
            {
                Id = m.Id,
                Content = m.Content,
                SentAt = m.SentAt,
                IsRead = m.IsRead,
                Direction = m.Direction,
                EmployeeId = m.EmployeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}"
            });
            
            return Ok(messageDtos);
        }
        
        // GET: api/Messages/unread/employee/5
        [HttpGet("unread/employee/{employeeId}")]
        public async Task<ActionResult<int>> GetUnreadMessagesCount(int employeeId, [FromQuery] string direction)
        {
            // Check if the current user is HR or the employee themselves
            if (User.FindFirst("Role")?.Value != "HR" && User.FindFirst("EmployeeId")?.Value != employeeId.ToString())
            {
                return Forbid();
            }
            
            var directionEnum = direction == "hr" ? 
                MessageDirection.HRToEmployee : 
                MessageDirection.EmployeeToHR;
                
            var count = await _messageRepository.GetUnreadCountForEmployeeAsync(employeeId, directionEnum);
            return Ok(count);
        }
        
        // GET: api/Messages/unread/hr
        [HttpGet("unread/hr")]
        [Authorize(Roles = "HR")]
        public async Task<ActionResult<int>> GetUnreadHRMessagesCount()
        {
            var count = await _messageRepository.GetUnreadHRMessagesCountAsync();
            return Ok(count);
        }
        
        // POST: api/Messages
        [HttpPost]
        public async Task<ActionResult<MessageDto>> CreateMessage(CreateMessageDto createMessageDto)
        {
            var currentUserRole = User.FindFirst("Role")?.Value;
            var currentEmployeeId = User.FindFirst("EmployeeId")?.Value;
            
            // Validate permissions
            if (currentUserRole != "HR" && currentEmployeeId != createMessageDto.EmployeeId.ToString())
            {
                return Forbid();
            }
            
            // Validate the direction based on user role
            if (currentUserRole == "HR" && createMessageDto.Direction != MessageDirection.HRToEmployee)
            {
                return BadRequest("HR users can only send messages with HRToEmployee direction");
            }
            
            if (currentUserRole != "HR" && createMessageDto.Direction != MessageDirection.EmployeeToHR)
            {
                return BadRequest("Employee users can only send messages with EmployeeToHR direction");
            }
            
            var employee = await _employeeRepository.GetByIdAsync(createMessageDto.EmployeeId);
            if (employee == null)
            {
                return NotFound("Employee not found");
            }
            
            var message = new Message
            {
                Content = createMessageDto.Content,
                Direction = createMessageDto.Direction,
                EmployeeId = createMessageDto.EmployeeId,
                Employee = employee,
                SentAt = DateTime.UtcNow,
                IsRead = false
            };
            
            await _messageRepository.AddAsync(message);
            
            var messageDto = new MessageDto
            {
                Id = message.Id,
                Content = message.Content,
                SentAt = message.SentAt,
                IsRead = message.IsRead,
                Direction = message.Direction,
                EmployeeId = message.EmployeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}"
            };
            
            return CreatedAtAction(nameof(GetEmployeeMessages), new { employeeId = createMessageDto.EmployeeId }, messageDto);
        }
        
        // PUT: api/Messages/5/read
        [HttpPut("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id, UpdateMessageReadStatusDto readStatusDto)
        {
            var message = await _messageRepository.GetByIdAsync(id);
            if (message == null)
            {
                return NotFound();
            }
            
            var currentUserRole = User.FindFirst("Role")?.Value;
            var currentEmployeeId = User.FindFirst("EmployeeId")?.Value;
            
            // Validate permissions
            if (currentUserRole != "HR" && currentEmployeeId != message.EmployeeId.ToString())
            {
                return Forbid();
            }
            
            // Validate that the user has permission to mark this message as read
            // HR users can mark employee-to-HR messages as read
            // Employee users can mark HR-to-employee messages as read
            if (currentUserRole == "HR" && message.Direction != MessageDirection.EmployeeToHR)
            {
                return BadRequest("HR users can only mark EmployeeToHR messages as read");
            }
            
            if (currentUserRole != "HR" && message.Direction != MessageDirection.HRToEmployee)
            {
                return BadRequest("Employee users can only mark HRToEmployee messages as read");
            }
            
            await _messageRepository.MarkAsReadAsync(id);
            
            return NoContent();
        }
        
        // PUT: api/Messages/employee/5/markallread
        [HttpPut("employee/{employeeId}/markallread")]
        public async Task<IActionResult> MarkAllAsRead(int employeeId, [FromQuery] string direction)
        {
            var currentUserRole = User.FindFirst("Role")?.Value;
            var currentEmployeeId = User.FindFirst("EmployeeId")?.Value;
            
            // Validate permissions
            if (currentUserRole != "HR" && currentEmployeeId != employeeId.ToString())
            {
                return Forbid();
            }
            
            var directionEnum = direction == "hr" ? 
                MessageDirection.HRToEmployee : 
                MessageDirection.EmployeeToHR;
                
            // Validate direction based on user role
            if (currentUserRole == "HR" && directionEnum != MessageDirection.EmployeeToHR)
            {
                return BadRequest("HR users can only mark EmployeeToHR messages as read");
            }
            
            if (currentUserRole != "HR" && directionEnum != MessageDirection.HRToEmployee)
            {
                return BadRequest("Employee users can only mark HRToEmployee messages as read");
            }
            
            await _messageRepository.MarkAllAsReadForEmployeeAsync(employeeId, directionEnum);
            
            return NoContent();
        }
    }
}