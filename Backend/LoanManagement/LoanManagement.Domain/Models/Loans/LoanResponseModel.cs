using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Loans
{
	public class LoanResponseModel
	{
		public Guid LoanId { get; set; }
		public string AccountNumber { get; set; } = string.Empty;
		public LoanStatus Status { get; set; }
		public string? Message { get; set; }
	}
}
