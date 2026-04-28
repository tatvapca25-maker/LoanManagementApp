namespace LoanManagement.Application.DTOs.Auth
{
	public class ChangePasswordRequestDto
	{
		public string NewPassword { get; set; } = string.Empty;
		public string CurrentPassword { get; set; } = string.Empty;
	}
}
