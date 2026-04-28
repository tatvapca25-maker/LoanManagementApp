using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.User;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface IUserService
    {
        Task<ApiResponse<Guid>> AddEditAsync(UserAddEditDto request, CancellationToken cancellationToken = default);
        Task<ApiResponse<PagedList<UserResponseDto>>> GetAllAsync(UserGetAllRequestDto request, CancellationToken cancellationToken = default);
        Task<ApiResponse<UserResponseDto?>> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default);
        Task<ApiResponse<bool>> DeleteAsync(Guid userId, CancellationToken cancellationToken = default);
    }
}

