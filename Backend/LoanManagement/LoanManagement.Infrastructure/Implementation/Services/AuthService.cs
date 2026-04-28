using LoanManagement.Application.DTOs.Auth;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Domain.Models.Auth;
using LoanManagement.Domain.Enums;
using LoanManagement.Infrastructure.Implementation.Helpers;
using LoanManagement.Application.Common;
using LoanManagement.Application.Common.Constants;
using LoanManagement.Application.Interfaces.Persistence;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class AuthService(IAuthRepository _authRepository, 
                            IJwtService _jwtService, 
                            ICustomerRepository _customerRepository, 
                            IApiResponseHelper _response) : IAuthService
    {

		public async Task<ApiResponse<bool>> SendOtpAsync(SendOtpRequest request)
		{
			if (request == null || string.IsNullOrWhiteSpace(request.MobileNumber))
				return _response.Failure<bool>(Constant.Auth.MobileRequired);

			// verify mobile belongs to a registered customer
			var customerId = await _customerRepository.IsMobileExistsAsync(request.MobileNumber, null);
			if (customerId == Guid.Empty)
				return _response.Failure<bool>(Constant.Auth.CustomerNotRegistered);

			// retry limit: max 5 per hour (repository uses a lightweight SP to count rows in last hour)
			int sentCount = await _authRepository.CountOtpsSentInLastHourAsync(request.MobileNumber);
			if (sentCount >= 5)
				return _response.Failure<bool>(Constant.Auth.OtpLimitExceeded);

			// get last otp record to check cooldown and expiry
			var otpRecord = await _authRepository.GetOtpByMobileAsync(request.MobileNumber);			

			// decide whether to generate new OTP or reuse existing (only if expired >5min)
			string otp;
			if (otpRecord == null || string.IsNullOrWhiteSpace(otpRecord.Otp) || otpRecord.OtpExpiry == null || otpRecord.OtpExpiry < DateTime.UtcNow)
			{
				var rng = new System.Random();
				otp = rng.Next(0, 1000000).ToString("D6");
			}
			else
			{
				otp = otpRecord.Otp!;
			}

			// save OTP via repository (stored procedure [Auth].Otp_Save handles expiry insertion)
			await _authRepository.SaveOtpAsync(request.MobileNumber, otp);

			// TODO: integrate SMS provider to send OTP. For now we do a placeholder.
			// e.g., _smsService.Send(request.MobileNumber, "Your OTP is ...");

			return _response.Success(true, Constant.Auth.OtpSent);
		}

		public async Task<ApiResponse<AuthResponse>> VerifyOtpAsync(VerifyOtpRequest request)
		{
			if (request == null || string.IsNullOrWhiteSpace(request.MobileNumber) || string.IsNullOrWhiteSpace(request.OtpCode))
				return _response.Failure<AuthResponse>(Constant.Auth.MobileAndOtpRequired);

			var status = await _authRepository.VerifyOtpAsync(request.MobileNumber, request.OtpCode);

            if (string.Equals(status, "SUCCESS", StringComparison.OrdinalIgnoreCase))
            {               
                var customerId = await _customerRepository.IsMobileExistsAsync(request.MobileNumber, null);
                if (customerId == Guid.Empty)
                    return _response.Failure<AuthResponse>(Constant.Auth.UserNotFound);

                var customer = await _customerRepository.GetCustomerByIdAsync(customerId);
                if (customer == null)
                    return _response.Failure<AuthResponse>(Constant.Auth.UserNotFound);

                // Generate token using customerId. Use mobile as email placeholder for token claims.
                string token = _jwtService.GenerateToken(customerId, request.MobileNumber, UserRole.Customer.ToString(), additionalClaims: new Dictionary<string, string?> { { "login_type", "OTP" } });

                var response = new AuthResponse
                {
                    AccessToken = token,
                    UserId = customerId,
                    EmailId = request.MobileNumber,
                    FirstName = customer.FullName, 
                    LastName = null,
                    Role = UserRole.Customer,
                    LanguageCode = customer.LanguageCode
                };

                return _response.Success(response);
            }

            return _response.Failure<AuthResponse>(status ?? Constant.Auth.OtpVerificationFailed);
		}

        public async Task<ApiResponse<bool>> ChangePasswordAsync(Guid userId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default)
        {
			string passwordHash = PasswordHelper.HashPassword(request.CurrentPassword);
			string? savedPassword = await _authRepository.GetUserPasswordHashAsync(userId, cancellationToken);

			if (savedPassword == null)
				return _response.Failure<bool>(Constant.Auth.UserNotFound);

			bool isVerified = PasswordHelper.VerifyPassword(request.CurrentPassword, savedPassword);

			if (!isVerified)
				return _response.Failure<bool>(Constant.Auth.PasswordDoesNotMatch);

			string newPasswordHash = PasswordHelper.HashPassword(request.NewPassword);
            bool result = await _authRepository.ChangePasswordAsync(userId, newPasswordHash, cancellationToken);
            
            if (result)
                return _response.Success(true, Constant.Auth.PasswordChanged);
            
            return _response.Failure<bool>(Constant.Auth.PasswordChangeFailed);
        }

        public async Task<ApiResponse<AuthResponse>> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
		{
            // Hash incoming password and call repository stored procedure
			string passwordHash = PasswordHelper.HashPassword(request.Password);
			dynamic? user = await _authRepository.GetUserByEmailAndPasswordHashAsync(request.EmailId, passwordHash, cancellationToken);

			if (user == null)
				return _response.Failure<AuthResponse>(Constant.Auth.UserNotFound);

			if (user.IsActive == 0) 
				return _response.Failure<AuthResponse>(Constant.Auth.DeactiveUser);
			
 			bool isVerified = PasswordHelper.VerifyPassword(request.Password, user.PasswordHash);
 
  			if (!isVerified) 
				return _response.Failure<AuthResponse>(Constant.Auth.InvalidCredentials);
 			
            Guid userId = user.UserId;
 
 			UserRole role = user.Role;
 
 			string token = _jwtService.GenerateToken(userId, user.EmailId, role.ToString());
 
			var response = new AuthResponse
			{
				AccessToken = token,
				UserId = userId,
				EmailId = user.EmailId,
				FirstName = user.FirstName,
				LastName = user.LastName,
				Role = role,
				LanguageCode = user.LanguageCode
			};

			return _response.Success(response);
		}
	}
}
