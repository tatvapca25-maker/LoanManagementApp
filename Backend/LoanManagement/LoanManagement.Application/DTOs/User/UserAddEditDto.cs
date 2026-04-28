using LoanManagement.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Application.DTOs.User
{
    public class UserAddEditDto
    {
        public Guid? UserId { get; set; } = null; // NULL for Add, value for Edit

		[Required]
        [EmailAddress]
        public required string EmailId { get; set; }

        [Required]
        public required string FirstName { get; set; }

        public string? LastName { get; set; }

        public string? Password { get; set; }

        [Required]
        public short Role { get; set; }

        public LanguageCode LanguageCode { get; set; } = LanguageCode.en;
	}
}
