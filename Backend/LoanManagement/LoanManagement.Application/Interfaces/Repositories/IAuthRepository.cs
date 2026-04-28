using LoanManagement.Domain.Models.Auth;

namespace LoanManagement.Application.Interfaces.Repositories
{
	public interface IAuthRepository
	{
        Task<LoginUser?> GetUserByEmailAndPasswordHashAsync(string emailId, string passwordHash, CancellationToken cancellationToken = default);
		Task<string?> GetUserPasswordHashAsync(Guid userId, CancellationToken cancellationToken = default);
		Task<bool> ChangePasswordAsync(Guid userId, string passwordHash, CancellationToken cancellationToken = default);
		Task<int> AddAuditLogAsync(AuditLogAddRequest request, CancellationToken cancellationToken = default);

        Task<Guid> SaveOtpAsync(string mobileNumber, string otp, CancellationToken cancellationToken = default);
        Task<LoanManagement.Domain.Models.Auth.OtpRecord?> GetOtpByMobileAsync(string mobileNumber, CancellationToken cancellationToken = default);
        Task<int> CountOtpsSentInLastHourAsync(string mobileNumber, CancellationToken cancellationToken = default);
		Task<string?> VerifyOtpAsync(string mobileNumber, string otp, CancellationToken cancellationToken = default);

	}
}
