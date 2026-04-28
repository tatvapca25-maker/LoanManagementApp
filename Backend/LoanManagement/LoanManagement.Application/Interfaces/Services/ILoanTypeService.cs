using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.LoanType;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface ILoanTypeService
    {
        Task<ApiResponse<PagedList<LoanTypeResponseDto>>> GetAllAsync(LoanTypeFilterDto filter, CancellationToken cancellationToken = default);
        Task<ApiResponse<LoanTypeResponseDto>> GetByIdAsync(int loanTypeId, CancellationToken cancellationToken);
        Task<ApiResponse<LoanTypeResponseDto>> AddEditAsync(int? loanTypeId, LoanTypeDto dto, CancellationToken cancellationToken);
    }
}
