using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Users
{
	public class AddEditRequestModel : BaseLoginIdModel
	{
		public Guid? UserId { get; set; } // NULL for Add, value for Edit
		public required string EmailId { get; set; }
		public required string FirstName { get; set; }
		public string? LastName { get; set; }
		public LanguageCode LanguageCode { get; set; } = LanguageCode.en;
		public required string PasswordHash { get; set; }
		public UserRole Role { get; set; }
		public bool IsActive { get; set; } = true; // default = 1
	}
}
