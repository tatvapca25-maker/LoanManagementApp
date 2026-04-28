using LoanManagement.Domain.Models.Loans;
using LoanManagement.Domain.Models.Payments;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface IPaymentRepository
    {
        Task<Guid?> AddEditPaymentAsync(Payment payment, CancellationToken cancellationToken = default);
        Task<IEnumerable<LoanPaymentModel>> GetByLoanIdAsync(Guid loginId, Guid loanId, CancellationToken cancellationToken = default);
    }
}