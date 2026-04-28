using LoanManagement.Application.DTOs.Dashboard;
using LoanManagement.Application.Common;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface IDashboardService
    {
        Task<ApiResponse<DashboardSummaryDto>> GetSummaryAsync(CancellationToken cancellationToken = default);
    }
}
