using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EmployeeOnboarding.API.Repositories
{
    public class RegistrationRepository : Repository<RegistrationRequest>, IRegistrationRepository
    {
        private new readonly ApplicationDbContext _context;

        public RegistrationRepository(ApplicationDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<RegistrationRequest?> GetByEmailAsync(string email)
        {
            return await _context.RegistrationRequests
                .FirstOrDefaultAsync(r => r.Email == email);
        }

        public async Task<IEnumerable<RegistrationRequest>> GetPendingAsync()
        {
            return await _context.RegistrationRequests
                .Where(r => r.Status == "Pending")
                .OrderByDescending(r => r.RequestDate)
                .ToListAsync();
        }
    }
}