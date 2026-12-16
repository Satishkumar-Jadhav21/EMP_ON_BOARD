using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Services
{
    public interface IProgressUpdateService
    {
        void QueueProgressUpdate(int employeeId);
        Task ProcessPendingUpdatesAsync();
    }
}