using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Auth
{
    public class LoginUser
    {
        public required Guid UserId { get; set; }
        public required string EmailId { get; set; }
        public required string FirstName { get; set; }
        public string? LastName { get; set; }
        public required UserRole Role { get; set; }
        public required string PasswordHash { get; set; }
        public int IsActive { get; set; }
        public LanguageCode LanguageCode { get; set; }
	}
}
