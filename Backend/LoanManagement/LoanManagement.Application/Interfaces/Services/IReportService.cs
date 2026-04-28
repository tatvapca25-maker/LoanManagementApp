using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Report;
using LoanManagement.Domain.Models;
using LoanManagement.Domain.Models.Report;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface IReportService
    {        
        Task<DailyCollectionReportResponse> GetDailyCollectionReportAsync(DailyCollectionRequest request, Guid? userId, Guid? customerId, CancellationToken cancellationToken = default);
        Task<PagedList<LoanStatusReport>> GetLoanStatusReportAsync(LoanStatusReportRequest request, CancellationToken cancellationToken = default);
        Task<OutstandingLoansReportResponse> GetOutstandingLoansReportAsync(OutstandingLoansRequest request, Guid? customerId, CancellationToken cancellationToken = default);
        Task<PagedList<Customer>> GetCustomerListReportAsync(CustomerFilterDto filter, Guid? userId, CancellationToken cancellationToken = default);
    }
}