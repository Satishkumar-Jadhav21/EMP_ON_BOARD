using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeOnboarding.API.Repositories
{
    public class MessageRepository : Repository<Message>, IMessageRepository
    {
        // Add 'new' keyword to indicate intentional hiding of base class field
        private new readonly ApplicationDbContext _context;
        
        public MessageRepository(ApplicationDbContext context) : base(context)
        {
            _context = context;
        }
        
        public async Task<IEnumerable<Message>> GetMessagesByEmployeeIdAsync(int employeeId)
        {
            return await _context.Messages
                .Where(m => m.EmployeeId == employeeId)
                .OrderByDescending(m => m.SentAt)
                .ToListAsync();
        }
        
        public async Task<int> GetUnreadCountForEmployeeAsync(int employeeId, MessageDirection direction)
        {
            return await _context.Messages
                .Where(m => m.EmployeeId == employeeId && m.Direction == direction && !m.IsRead)
                .CountAsync();
        }
        
        public async Task<int> GetUnreadHRMessagesCountAsync()
        {
            return await _context.Messages
                .Where(m => m.Direction == MessageDirection.EmployeeToHR && !m.IsRead)
                .CountAsync();
        }
        
        public async Task MarkAsReadAsync(int messageId)
        {
            var message = await _context.Messages.FindAsync(messageId);
            if (message != null)
            {
                message.IsRead = true;
                await _context.SaveChangesAsync();
            }
        }
        
        public async Task MarkAllAsReadForEmployeeAsync(int employeeId, MessageDirection direction)
        {
            var messages = await _context.Messages
                .Where(m => m.EmployeeId == employeeId && m.Direction == direction && !m.IsRead)
                .ToListAsync();
                
            foreach (var message in messages)
            {
                message.IsRead = true;
            }
            
            await _context.SaveChangesAsync();
        }
    }
}