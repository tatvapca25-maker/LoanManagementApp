using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Common.Constants;
using LoanManagement.Application.Interfaces.Services;
using Mapster;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Domain.Models.Loans;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Common;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class LoanService(ILoanRepository _repo, 
                            ICurrentUserProvider _currentUserProvider, 
                            IApiResponseHelper _response) : ILoanService
    {

        public async Task<ApiResponse<PagedList<LoanListDto>>> GetAllLoansAsync(LoanFilterDto filter)
        {
            Guid loginId = _currentUserProvider.GetCurrentUser().UserId;

			IEnumerable<LoanGetAllModel> pagedLoans = await _repo.GetAllAsync(loginId, filter);
            
            return _response.Success(new PagedList<LoanListDto>
			{
				TotalCount = pagedLoans.FirstOrDefault()?.TotalRecords ?? 0,
				Page = filter.PageNumber,
				PageSize = filter.PageSize,
				Items = pagedLoans.Adapt<IEnumerable<LoanListDto>>()
			});
        }

        public async Task<ApiResponse<LoanResponseDto>> GetByIdAsync(Guid loanId, CancellationToken cancellationToken = default)
        {
            if (loanId == Guid.Empty)
                return _response.Failure<LoanResponseDto>(Constant.Loan.InvalidLoanId);

            var (loanModel, media, payments) = await _repo.GetByIdAsync(loanId, cancellationToken);
            
            if (loanModel == null)
                return _response.Failure<LoanResponseDto>(Constant.Loan.LoanNotFound);    
            
            LoanResponseDto dto = loanModel.Adapt<LoanResponseDto>();
            dto.Media = media?.Adapt<List<CollateralMediaDto>>() ?? new List<CollateralMediaDto>();
            dto.Payments = payments?.Adapt<List<LoanPaymentDto>>() ?? new List<LoanPaymentDto>();
            
            return _response.Success(dto);
        }

        public async Task<ApiResponse<LoanAddResponseDto>> AddEditAsync(Guid? loanId, LoanDto dto, CancellationToken cancellationToken = default)
        {
            Guid loginId = _currentUserProvider.GetCurrentUser().UserId;

			// Map DTO -> Domain model using Mapster
			var loanModel = dto.Adapt<Loan>();

            loanModel.LoanId = loanId ?? null;

			LoanResponseModel? loanResult = await _repo.AddEditAsync(loanId, loanModel, loginId, cancellationToken);
            
            if (loanResult == null || loanResult.LoanId == Guid.Empty)
                return _response.Failure<LoanAddResponseDto>(Constant.Loan.FailedToAddOrUpdateLoan);

            return _response.Success(loanResult.Adapt<LoanAddResponseDto>());
        }

        public async Task<ApiResponse<LoanInterestSummaryDto>> GetInterestSummaryByIdAsync(Guid loanId, CancellationToken cancellationToken = default)
        {
            if (loanId == Guid.Empty)
                return _response.Failure<LoanInterestSummaryDto>(Constant.Loan.InvalidLoanId);

            LoanInterestSummary? summary = await _repo.GetInterestSummaryByIdAsync(loanId, cancellationToken);
            
            if (summary == null)
                return _response.Failure<LoanInterestSummaryDto>(Constant.Loan.LoanNotFound);

            LoanInterestSummaryDto dto = summary.Adapt<LoanInterestSummaryDto>();
            return _response.Success(dto);
        }
    }
}
