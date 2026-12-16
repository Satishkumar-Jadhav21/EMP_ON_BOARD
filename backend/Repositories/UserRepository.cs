using EmployeeOnboarding.API.Data;
using EmployeeOnboarding.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace EmployeeOnboarding.API.Repositories
{
    public class UserRepository : Repository<User>, IUserRepository
    {
        public UserRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            return await _dbSet.FirstOrDefaultAsync(u => u.Username.ToLower() == username.ToLower());
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _dbSet.FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<User?> GetByResetTokenAsync(string resetToken)
        {
            // Use StringComparison.OrdinalIgnoreCase for case-insensitive comparison
            return await _dbSet.FirstOrDefaultAsync(u => 
                u.PasswordResetToken != null &&
                u.PasswordResetToken.Equals(resetToken, StringComparison.OrdinalIgnoreCase) && 
                u.ResetTokenExpires > DateTime.UtcNow);
        }

        public async Task<User?> GetByResetTokenNoExpirationCheckAsync(string resetToken)
        {
            // Only check if the token matches, ignore expiration
            return await _dbSet.FirstOrDefaultAsync(u => 
                u.PasswordResetToken != null &&
                u.PasswordResetToken.Equals(resetToken, StringComparison.OrdinalIgnoreCase));
        }

        public async Task<bool> UsernameExistsAsync(string username)
        {
            return await _dbSet.AnyAsync(u => u.Username.ToLower() == username.ToLower());
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _dbSet.AnyAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<IEnumerable<User>> GetUsersByRoleAsync(string role)
        {
            return await _dbSet.Where(u => u.Role == role).ToListAsync();
        }
    }
}