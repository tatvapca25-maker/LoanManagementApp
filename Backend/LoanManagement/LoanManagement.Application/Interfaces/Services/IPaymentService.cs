using LoanManagement.Application.DTOs.Payment;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Loan;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<ApiResponse<Guid>> AddEditPaymentAsync(Guid? paymentId, AddEditPaymentDto dto, CancellationToken cancellationToken = default);
        Task<ApiResponse<List<LoanPaymentDto>>> GetByLoanId(Guid loanId, CancellationToken cancellationToken = default);
    }
}