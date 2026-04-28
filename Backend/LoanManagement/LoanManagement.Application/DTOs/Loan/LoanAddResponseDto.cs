namespace LoanManagement.Application.DTOs.Loan
{
	public class LoanAddResponseDto
	{
		public Guid LoanId { get; set; }
		public string AccountNumber { get; set; } = string.Empty;
	}
}
