using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.DTOs.Report;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Domain.Enums;
using LoanManagement.Domain.Models;
using LoanManagement.Domain.Models.Report;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class ReportService : IReportService
    {
        private readonly IReportRepository _repo;
        private readonly ILoanRepository _loanRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly ICurrentUserProvider _currentUserProvider;
        private readonly Microsoft.Extensions.Logging.ILogger<ReportService> _logger;

        public ReportService(
            IReportRepository repo, 
            ILoanRepository loanRepo, 
            ICustomerRepository customerRepo, 
            ICurrentUserProvider currentUserProvider,
            Microsoft.Extensions.Logging.ILogger<ReportService> logger)
        {
            _repo = repo;
            _loanRepo = loanRepo;
            _customerRepo = customerRepo;
            _currentUserProvider = currentUserProvider;
            _logger = logger;
        }

        public async Task<LoanManagement.Application.DTOs.Report.DailyCollectionReportResponse> GetDailyCollectionReportAsync(DailyCollectionRequest request, Guid? userId, Guid? customerId, CancellationToken cancellationToken = default)
        {
            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            var data = await _repo.GetDailyCollectionReportAsync(request.FromDate, request.ToDate, userId, customerId, loginId, cancellationToken);
            var list = data.ToList();
            var totalCollection = list.Sum(x => x.PaymentAmount ?? 0);
            var totalPrincipal = list.Sum(x => x.PrincipalPaid ?? 0);
            var totalInterest = list.Sum(x => x.InterestPaid ?? 0);

            var paged = new PagedList<DailyCollectionDto>
            {
                Items = list,
                Page = 1,
                PageSize = list.Count > 0 ? list.Count : 10,
                TotalCount = list.Count
            };

            return new LoanManagement.Application.DTOs.Report.DailyCollectionReportResponse
            {
                Result = paged,
                TotalCollection = totalCollection,
                TotalPrincipal = totalPrincipal,
                TotalInterest = totalInterest
            };
        }

        public async Task<PagedList<LoanStatusReport>> GetLoanStatusReportAsync(LoanStatusReportRequest request, CancellationToken cancellationToken = default)
        {
            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            
            var filter = new LoanFilterDto
            {
                Status = (LoanStatus?)request.Status,
                FromDate = request.FromDate,
                ToDate = request.ToDate,
                PageNumber = request.PageNumber ?? 1,
                PageSize = request.PageSize ?? 10
            };

            var loans = await _loanRepo.GetAllAsync(loginId, filter);
            var list = loans.Select(l => new LoanStatusReport
            {
                LoanId = l.LoanId,
                AccountNumber = l.AccountNumber,
                FullName = l.FullName,
                PrincipalAmount = l.PrincipalAmount,
                InterestRate = 0, // Placeholder as not directly in LoanGetAllModel
                StartDate = l.StartDate,
                EndDate = null,
                Status = l.Status.ToString()
            }).ToList();

            var totalCount = loans.FirstOrDefault()?.TotalRecords ?? 0;

            return new PagedList<LoanStatusReport>
            {
                Items = list,
                Page = filter.PageNumber,
                PageSize = filter.PageSize,
                TotalCount = totalCount
            };
        }

        public async Task<OutstandingLoansReportResponse> GetOutstandingLoansReportAsync(OutstandingLoansRequest request, Guid? customerId, CancellationToken cancellationToken = default)
        {
            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            var data = await _repo.GetOutstandingLoansReportAsync(request.FromDate, request.ToDate, customerId, request.Status, loginId, cancellationToken);
            var list = data.ToList();

            var response = new OutstandingLoansReportResponse
            {
                Data = list,
                Summary = new OutstandingLoansSummary
                {
                    TotalLoans = list.Count,
                    TotalOutstanding = list.Sum(x => x.OutstandingPrincipal),
                    TotalPrincipalPaid = list.Sum(x => x.TotalPrincipalPaid),
                    TotalInterestPaid = list.Sum(x => x.TotalInterestPaid)
                }
            };

            return response;
        }

        public async Task<PagedList<Customer>> GetCustomerListReportAsync(CustomerFilterDto filter, Guid? userId, CancellationToken cancellationToken = default)
        {
            if (filter.PageNumber <= 0) filter.PageNumber = 1;
            if (filter.PageSize <= 0) filter.PageSize = 10;
            
            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            // If a specific userId is requested for filtering, use it; otherwise use the current user's loginId
            filter.LoginId = userId ?? loginId; 
            
            var data = await _customerRepo.GetAllCustomersAsync(filter);
            var list = data.ToList();
            var totalCount = list.FirstOrDefault()?.TotalRecords ?? 0;

            return new PagedList<Customer>
            {
                Items = list,
                Page = filter.PageNumber,
                PageSize = filter.PageSize,
                TotalCount = totalCount
            };
        }
    }
}