using System;
using System.Collections.Concurrent;
using System.Threading;
using System.Threading.Tasks;
using EmployeeOnboarding.API.Repositories;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace EmployeeOnboarding.API.Services
{
    public class ProgressUpdateService : BackgroundService, IProgressUpdateService
    {
        private readonly ConcurrentQueue<int> _pendingUpdates = new ConcurrentQueue<int>();
        private readonly SemaphoreSlim _signal = new SemaphoreSlim(0);
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<ProgressUpdateService> _logger;

        public ProgressUpdateService(IServiceProvider serviceProvider, ILogger<ProgressUpdateService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        public void QueueProgressUpdate(int employeeId)
        {
            _pendingUpdates.Enqueue(employeeId);
            _signal.Release();
            _logger.LogInformation($"Queued progress update for employee {employeeId}");
        }

        public async Task ProcessPendingUpdatesAsync()
        {
            if (_pendingUpdates.TryDequeue(out int employeeId))
            {
                try
                {
                    using var scope = _serviceProvider.CreateScope();
                    var progressRepo = scope.ServiceProvider.GetRequiredService<IProgressTrackerRepository>();

                    _logger.LogInformation($"Processing progress update for employee {employeeId}");
                    var stopwatch = System.Diagnostics.Stopwatch.StartNew();

                    await progressRepo.UpdateProgressAsync(employeeId);

                    stopwatch.Stop();
                    _logger.LogInformation($"Progress update for employee {employeeId} completed in {stopwatch.ElapsedMilliseconds}ms");
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, $"Error updating progress for employee {employeeId}");
                }
            }
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            try
            {
                while (!stoppingToken.IsCancellationRequested)
                {
                    await _signal.WaitAsync(stoppingToken);
                    await ProcessPendingUpdatesAsync();
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                _logger.LogInformation("Progress update service is stopping.");
            }
        }
    }
}
