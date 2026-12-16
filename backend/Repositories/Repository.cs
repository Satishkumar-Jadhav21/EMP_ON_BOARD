using System.Linq.Expressions;
using EmployeeOnboarding.API.Data;
using Microsoft.EntityFrameworkCore;

namespace EmployeeOnboarding.API.Repositories
{
    public class Repository<T> : IRepository<T> where T : class
    {
        protected readonly ApplicationDbContext _context;
        protected readonly DbSet<T> _dbSet;

        public Repository(ApplicationDbContext context)
        {
            _context = context;
            _dbSet = context.Set<T>();
        }

        public virtual async Task<T> AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
            await SaveChangesAsync();
            return entity;
        }

        public virtual async Task DeleteAsync(int id)
        {
            var entity = await _dbSet.FindAsync(id);
            if (entity != null)
            {
                _dbSet.Remove(entity);
                await SaveChangesAsync();
            }
        }

        public virtual async Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> expression)
        {
            return await _dbSet.Where(expression).ToListAsync();
        }

        public virtual async Task<IEnumerable<T>> GetAllAsync()
        {
            return await _dbSet.ToListAsync();
        }

        public virtual async Task<T?> GetByIdAsync(int id)
        {
            return await _dbSet.FindAsync(id);
        }

        public virtual async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        public virtual async Task UpdateAsync(T entity)
        {
            try
            {
                // Set the entity state to modified rather than calling Update
                _context.Entry(entity).State = EntityState.Modified;
                await SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                // Log concurrency exception
                // Re-throw as this is a specific exception that should be handled by the caller
                throw;
            }
            catch (Exception)
            {
                // Log the exception
                throw;
            }
        }
    }
}