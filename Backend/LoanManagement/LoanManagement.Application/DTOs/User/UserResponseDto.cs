using LoanManagement.Domain.Enums;

namespace LoanManagement.Application.DTOs.User
{
    public class UserResponseDto
    {
        public Guid UserId { get; set; }
        public string EmailId { get; set; } = null!;
        public string FirstName { get; set; } = null!;
        public string? LastName { get; set; }
        public UserRole Role { get; set; }
        public bool IsActive { get; set; }
        public LanguageCode LanguageCode { get; set; }
    }
}
