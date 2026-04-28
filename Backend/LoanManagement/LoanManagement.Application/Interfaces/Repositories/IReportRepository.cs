using LoanManagement.Domain.Models.Report;
using LoanManagement.Application.DTOs.Report;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface IReportRepository
    {
        //Task<IEnumerable<DailyCollection>> GetDailyCollectionAsync(DateTime fromDate, DateTime toDate, Guid? userId, Guid loginId, CancellationToken cancellationToken = default);
        Task<IEnumerable<DailyCollectionDto>> GetDailyCollectionReportAsync(DateTime? fromDate, DateTime? toDate, Guid? userId, Guid? customerId, Guid loginId, CancellationToken cancellationToken = default);       
        Task<IEnumerable<LoanStatusReport>> GetLoanStatusReportAsync(int? status, DateTime? fromDate, DateTime? toDate, Guid loginId, CancellationToken cancellationToken = default);
        Task<IEnumerable<OutstandingLoanDto>> GetOutstandingLoansReportAsync(DateTime? fromDate, DateTime? toDate, Guid? customerId, int? status, Guid loginId, CancellationToken cancellationToken = default);
    }
}