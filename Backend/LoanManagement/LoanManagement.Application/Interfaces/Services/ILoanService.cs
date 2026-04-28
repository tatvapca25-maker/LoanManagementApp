using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Loan;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface ILoanService
    {
        Task<ApiResponse<PagedList<LoanListDto>>> GetAllLoansAsync(LoanFilterDto filter);
        Task<ApiResponse<LoanResponseDto>> GetByIdAsync(Guid loanId, CancellationToken cancellationToken = default);
        Task<ApiResponse<LoanAddResponseDto>> AddEditAsync(Guid? loanId, LoanDto dto, CancellationToken cancellationToken = default);
        Task<ApiResponse<LoanInterestSummaryDto>> GetInterestSummaryByIdAsync(Guid loanId, CancellationToken cancellationToken = default);
    }
}
