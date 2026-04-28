using LoanManagement.Domain.Models.Report;
using LoanManagement.Application.DTOs.Report;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class ReportRepository : IReportRepository
    {
        private readonly ISqlDataAccess _db;

        public ReportRepository(ISqlDataAccess db)
        {
            _db = db;
        }    

        public async Task<IEnumerable<LoanManagement.Application.DTOs.Report.DailyCollectionDto>> GetDailyCollectionReportAsync(DateTime? fromDate, DateTime? toDate, Guid? userId, Guid? customerId, Guid loginId, CancellationToken cancellationToken = default)
        {
            var parameters = new { FromDate = fromDate, ToDate = toDate, UserId = userId, CustomerId = customerId,
                LoginId = loginId };
            // Call stored procedure [Reports].[DailyCollection_Get]
            return await _db.QueryAsync<LoanManagement.Application.DTOs.Report.DailyCollectionDto, object>("[Reports].[DailyCollection_Get]", parameters, CommandType.StoredProcedure, cancellationToken);
        }

        public async Task<IEnumerable<LoanStatusReport>> GetLoanStatusReportAsync(int? status, DateTime? fromDate, DateTime? toDate, Guid loginId, CancellationToken cancellationToken = default)
        {
            var parameters = new { Status = status, FromDate = fromDate, ToDate = toDate, LoginId = loginId };

            // Use stored procedure [Reports].[LoanList_Get] to fetch loan status report
            return await _db.QueryAsync<LoanStatusReport, object>(
                "[Reports].[LoanList_Get]",
                parameters,
                CommandType.StoredProcedure,
                cancellationToken);
        }

        public async Task<IEnumerable<OutstandingLoanDto>> GetOutstandingLoansReportAsync(DateTime? fromDate, DateTime? toDate, Guid? customerId, int? status, Guid loginId, CancellationToken cancellationToken = default)
        {
            var parameters = new
            {
                FromDate = fromDate,
                ToDate = toDate,
                CustomerId = customerId,
                Status = status,
                LoginId = loginId
            };

            return await _db.QueryAsync<OutstandingLoanDto, object>(
                "[Reports].[OutstandingLoans_Get]",
                parameters,
                CommandType.StoredProcedure,
                cancellationToken);
        }
    }
}