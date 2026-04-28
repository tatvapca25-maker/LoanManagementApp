using LoanManagement.Application.DTOs.Payment;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Common.Constants;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Domain.Models.Loans;
using LoanManagement.Domain.Models.Payments;
using LoanManagement.Application.Interfaces.Persistence;
using Mapster;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.Common;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class PaymentService(IPaymentRepository _paymentRepository, 
                               ICurrentUserProvider _currentUserProvider, 
                               IApiResponseHelper _response) : IPaymentService
    {

		public async Task<ApiResponse<Guid>> AddEditPaymentAsync(Guid? paymentId, AddEditPaymentDto dto, CancellationToken cancellationToken = default)
		{
			Guid loginId = _currentUserProvider.GetCurrentUser().UserId;

			if (dto.LoanId == Guid.Empty || loginId == Guid.Empty)
				return _response.Failure<Guid>(Constant.Payment.InvalidPayload);
			
			Payment payment = dto.Adapt<Payment>();
			payment.LoginId = loginId;
			payment.PaymentId = paymentId ?? null;

			Guid? Id = await _paymentRepository.AddEditPaymentAsync(payment, cancellationToken);
			string messageKey = paymentId == null || paymentId == Guid.Empty
				? Constant.Payment.PaymentAddedSuccess
				: Constant.Payment.PaymentUpdatedSuccess;

			if (Id == null)
				return _response.Failure<Guid>(Constant.Payment.PaymentFailed);

			return _response.Success(Id ?? Guid.Empty, messageKey);
		}

		public async Task<ApiResponse<List<LoanPaymentDto>>> GetByLoanId(Guid loanId, CancellationToken cancellationToken = default) 
		{
			Guid loginId = _currentUserProvider.GetCurrentUser().UserId;

			IEnumerable<LoanPaymentModel> pagedLoans = await _paymentRepository.GetByLoanIdAsync(loginId, loanId, cancellationToken);
			
			return _response.Success(pagedLoans.Adapt<List<LoanPaymentDto>>());
		}
	}
}