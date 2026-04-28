using LoanManagement.Domain.Enums;
namespace LoanManagement.Domain.Models.Loans
{
    public class LoanGetAllModel
    {
		public Guid LoanId { get; set; }
		public Guid CustomerId { get; set; }
		public string FullName { get; set; } = string.Empty;
		public string LoanTypeName { get; set; } = string.Empty;
		public string AccountNumber { get; set; } = string.Empty;
		public decimal PrincipalAmount { get; set; }
		public decimal OutstandingPrincipal { get; set; }
		public decimal InterestRate { get; set; }
		public decimal TotalInterestPaid { get; set; }
		public DateTime StartDate { get; set; }
		public LoanStatus? Status { get; set; }
		public bool IsFirstInstallment { get; set; }
		public int TotalRecords { get; set; }
	}
}
