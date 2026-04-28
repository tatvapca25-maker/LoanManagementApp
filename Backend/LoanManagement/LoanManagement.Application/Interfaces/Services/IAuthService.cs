using LoanManagement.Application.DTOs.Auth;
using LoanManagement.Domain.Models.Auth;
using LoanManagement.Application.Common;

namespace LoanManagement.Application.Interfaces.Services
{
	public interface IAuthService
	{
		Task<ApiResponse<AuthResponse>> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);
		Task<ApiResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default);

		Task<ApiResponse<bool>> SendOtpAsync(Application.DTOs.Auth.SendOtpRequest request);
		Task<ApiResponse<AuthResponse>> VerifyOtpAsync(Application.DTOs.Auth.VerifyOtpRequest request);
	}
}
