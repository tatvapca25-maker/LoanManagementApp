namespace LoanManagement.Application.DTOs.Loan
{
	public class LoanInterestSummaryDto
	{
		public Guid LoanId { get; set; }
		public required string CustomerName { get; set; }
		public required string AccountNumber { get; set; }
		public decimal InterestRate { get; set; }
		public decimal PrincipalAmount { get; set; }
		public decimal OutstandingPrincipal { get; set; }
		public decimal InterestAmount { get; set; }
		public DateTime StartDate { get; set; }
		public required string LoanTypeName { get; set; }
		public decimal TotalDueAmount
		{
			get { return OutstandingPrincipal + InterestAmount; }
		}
	}
}