using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Auth
{
    public class AuthResponse
    {
        public required string AccessToken { get; set; }
        public required string EmailId { get; set; }
        public required string FirstName { get; set; }
        public string? LastName { get; set; }
        public required UserRole Role { get; set; }
        public required Guid UserId { get; set; } = Guid.Empty;
        public LanguageCode LanguageCode { get; set; }
	}
}