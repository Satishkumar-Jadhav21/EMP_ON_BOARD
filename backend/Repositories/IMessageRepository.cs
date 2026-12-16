using EmployeeOnboarding.API.Models;

namespace EmployeeOnboarding.API.Repositories
{
    public interface IMessageRepository : IRepository<Message>
    {
        Task<IEnumerable<Message>> GetMessagesByEmployeeIdAsync(int employeeId);
        Task<int> GetUnreadCountForEmployeeAsync(int employeeId, MessageDirection direction);
        Task<int> GetUnreadHRMessagesCountAsync();
        Task MarkAsReadAsync(int messageId);
        Task MarkAllAsReadForEmployeeAsync(int employeeId, MessageDirection direction);
    }
}