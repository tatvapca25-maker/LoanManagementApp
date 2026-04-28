using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Users
{
	public class GetAllResponseModel
	{
		public int RowIndex { get; set; }

		public Guid UserId { get; set; }

		public required string EmailId { get; set; }

		public required string FirstName { get; set; }

		public string? LastName { get; set; }

		public UserRole Role { get; set; }

		public bool IsActive { get; set; }

		public DateTime CreatedAt { get; set; }

		public LanguageCode LanguageCode { get; set; }

		public int TotalRecords { get; set; }
	}
}
