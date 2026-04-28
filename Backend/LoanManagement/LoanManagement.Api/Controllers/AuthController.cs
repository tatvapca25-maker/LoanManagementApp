using LoanManagement.Application.DTOs.Auth;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Domain.Models.Auth;
using LoanManagement.Application.Common;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace LoanManagement.Api.Controllers
{
	[ApiController]
	[Route("api/[controller]")]
	public class AuthController : Controller
	{
		private readonly IAuthService _authService;

		public AuthController(IAuthService authService)
		{
			_authService = authService;
		}

		[HttpPost("login")]
		public async Task<IActionResult> Login(LoginRequestDto request, CancellationToken cancellationToken)
		{
			ApiResponse<AuthResponse> response = await _authService.LoginAsync(request, cancellationToken);

 			return Ok(response);
 		}

		[HttpPost("send-otp")]
		public async Task<IActionResult> SendOtp(SendOtpRequest request)
		{
			ApiResponse<bool> response = await _authService.SendOtpAsync(request);
			if (!response.Success)
			{
				return BadRequest(response);
			}

			return Ok(response);
		}

		[HttpPost("verify-otp")]
		public async Task<IActionResult> VerifyOtp(VerifyOtpRequest request)
		{
			ApiResponse<AuthResponse> response = await _authService.VerifyOtpAsync(request);
			return Ok(response);
		}

		[HttpPost("changepassword")]
		[Authorize]
		public async Task<IActionResult> ChangePassword(ChangePasswordRequestDto request, CancellationToken cancellationToken)
		{
			string? userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
			if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
				return Unauthorized(ApiResponse<bool>.FailureResponse("Invalid token."));

			ApiResponse<bool> response = await _authService.ChangePasswordAsync(userId, request, cancellationToken);
			return Ok(response);
		}
	}
}
