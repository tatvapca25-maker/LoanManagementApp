using LoanManagement.Application.DTOs.Dashboard;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface IDashboardRepository
    {
        Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default);
    }
}
