namespace LoanManagement.Application.DTOs.Loan
{
	public class LoanListDto
	{
		public Guid LoanId { get; set; }
		public string CustomerName { get; set; } = string.Empty;
		public string LoanTypeName { get; set; } = string.Empty;
		public string AccountNumber { get; set; } = string.Empty;
		public decimal PrincipalAmount { get; set; }
		public decimal OutstandingPrincipal { get; set; }
		public decimal InterestRate { get; set; }
		public decimal TotalInterestPaid { get; set; }
		public DateTime StartDate { get; set; }
		public bool IsFirstInstallment { get; set; }
		public string Status { get; set; } = string.Empty;
	}
}
