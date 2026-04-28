using LoanManagement.Application.DTOs.Dashboard;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application.Common;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IDashboardRepository _dashboardRepository;

        public DashboardService(IDashboardRepository dashboardRepository)
        {
            _dashboardRepository = dashboardRepository;
        }

        public async Task<ApiResponse<DashboardSummaryDto>> GetSummaryAsync(CancellationToken cancellationToken = default)
        {
            var data = await _dashboardRepository.GetSummaryAsync(cancellationToken);
            return ApiResponse<DashboardSummaryDto>.SuccessResponse(data);
        }
    }
}
