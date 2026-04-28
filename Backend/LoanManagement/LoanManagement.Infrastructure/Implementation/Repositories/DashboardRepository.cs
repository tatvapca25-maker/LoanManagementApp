using LoanManagement.Application.DTOs.Dashboard;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly ISqlDataAccess _db;

        public DashboardRepository(ISqlDataAccess db)
        {
            _db = db;
        }

        public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default)
        {
            var result = await _db.QuerySingleAsync<DashboardSummaryDto, object>("Fin.Dashboard_Summary", null, CommandType.StoredProcedure, cancellationToken);
            return result ?? new DashboardSummaryDto();
        }
    }
}
