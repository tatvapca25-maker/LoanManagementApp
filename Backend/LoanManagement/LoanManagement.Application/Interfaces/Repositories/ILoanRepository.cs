using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Domain.Models.Loans;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface ILoanRepository
    {
        Task<IEnumerable<LoanGetAllModel>> GetAllAsync(Guid loginId, LoanFilterDto filter);
        Task<IEnumerable<Loan>> GetLoansByCustomerIdAsync(Guid customerId);
        Task<LoanResponseModel?> AddEditAsync(Guid? loanId, Loan loanModel, Guid loginId, CancellationToken cancellationToken = default);
        Task<(LoanGetByIdModel? Loan, IEnumerable<CollateralMedia> Media, IEnumerable<LoanPaymentModel> Payments)> GetByIdAsync(Guid loanId, CancellationToken cancellationToken = default);
        Task<LoanInterestSummary?> GetInterestSummaryByIdAsync(Guid loanId, CancellationToken cancellationToken = default);
    }
}
