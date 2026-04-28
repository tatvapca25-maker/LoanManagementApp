namespace LoanManagement.Application.DTOs.Auth
{
	public class RegisterRequestDto
	{
		public required string EmailId { get; set; }
		public required string FirstName { get; set; }
		public string? LastName { get; set; }
		public required string Password { get; set; }
		public string? Mobile { get; set; }
		public required string Role { get; set; }
	}
}
