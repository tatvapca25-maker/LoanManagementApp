using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Persistence;
using System.Data;
using LoanManagement.Domain.Models.Auth;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
	public class AuthRepository : IAuthRepository
	{
		private readonly ISqlDataAccess _sqlDataAccess;

		public AuthRepository(ISqlDataAccess sqlDataAccess)
		{
			_sqlDataAccess = sqlDataAccess;
		}

        public async Task<LoginUser?> GetUserByEmailAndPasswordHashAsync(string emailId, string passwordHash, CancellationToken cancellationToken = default)
		{
			var parameters = new { EmailId = emailId, PasswordHash = passwordHash };

			var result = await _sqlDataAccess.QuerySingleAsync<LoginUser, object>("[App].[UserLogin]", parameters, CommandType.StoredProcedure, cancellationToken);

			return result;
		}

        public async Task<string?> GetUserPasswordHashAsync(Guid userId, CancellationToken cancellationToken = default)
		{
			object parameters = new { Id = userId };

			var passwordHash = await _sqlDataAccess.QuerySingleAsync<string, object>("[App].[User_GetPasswordHashById]", parameters, CommandType.StoredProcedure, cancellationToken);

			return passwordHash;
		}

        public async Task<bool> ChangePasswordAsync(Guid userId, string passwordHash, CancellationToken cancellationToken = default)
        {
            object parameters = new { Id = userId, PasswordHash = passwordHash };
            var result = await _sqlDataAccess.QuerySingleAsync<dynamic, object>("[App].[User_ChangePassword]", parameters, CommandType.StoredProcedure, cancellationToken);
            return result != null && result.AffectedRows > 0;
        }

        public async Task<Guid> SaveOtpAsync(string mobileNumber, string otp, CancellationToken cancellationToken = default)
        {
            var parameters = new { MobileNumber = mobileNumber, OtpCode = otp };
            var id = await _sqlDataAccess.QuerySingleAsync<Guid, object>("[Auth].[Otp_Save]", parameters, CommandType.StoredProcedure, cancellationToken);
            return id;
        }

        public async Task<OtpRecord?> GetOtpByMobileAsync(string mobileNumber, CancellationToken cancellationToken = default)
        {
            var parameters = new { MobileNumber = mobileNumber };
            var result = await _sqlDataAccess.QuerySingleAsync<OtpRecord, object>("[Auth].[Otp_GetByMobile]", parameters, CommandType.StoredProcedure, cancellationToken);
            return result;
        }

        public async Task<string?> VerifyOtpAsync(string mobileNumber, string otp, CancellationToken cancellationToken = default)
        {
            var parameters = new { MobileNumber = mobileNumber, OtpCode = otp };
            var status = await _sqlDataAccess.QuerySingleAsync<string, object>("[Auth].[Otp_Verify]", parameters, CommandType.StoredProcedure, cancellationToken);
            return status;
        }      

        public async Task<int> CountOtpsSentInLastHourAsync(string mobileNumber, CancellationToken cancellationToken = default)
        {
            var parameters = new { MobileNumber = mobileNumber };
            var count = await _sqlDataAccess.QuerySingleAsync<int, object>("[Auth].[Otp_CountLastHour]", parameters, CommandType.StoredProcedure, cancellationToken);
            return count;
        }

        public async Task<int> AddAuditLogAsync(AuditLogAddRequest request, CancellationToken cancellationToken = default)
        {
            var parameters = new {
                Action = request.Action,
                EntityName = request.EntityName,
                EntityId = request.EntityId,
                Payload = request.Payload,
                LoginId = request.LoginId
            };
            var result = await _sqlDataAccess.QuerySingleAsync<dynamic, object>("[App].[AuditLog_Add]", parameters, CommandType.StoredProcedure, cancellationToken);
            return result != null && result.AuditId != null ? (int)result.AuditId : 0;
        }
	}
}