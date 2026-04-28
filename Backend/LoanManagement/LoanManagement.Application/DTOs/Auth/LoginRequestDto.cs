using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Application.DTOs.Auth
{
	public class LoginRequestDto
	{
		[Required(ErrorMessage = "Email is required.")]
		[EmailAddress(ErrorMessage = "Invalid email address.")]
		public required string EmailId { get; set; }

		[Required(ErrorMessage = "Password is required.")]
		public required string Password { get; set; }
	}
}
