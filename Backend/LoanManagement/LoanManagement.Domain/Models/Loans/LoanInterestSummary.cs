namespace LoanManagement.Domain.Models.Loans
{
    public class LoanInterestSummary
    {
        public Guid LoanId { get; set; }
        public string FullName { get; set; }
        public string AccountNumber { get; set; }
        public decimal PrincipalAmount { get; set; }
        public decimal OutstandingPrincipal { get; set; }
        public decimal InterestRate { get; set; }
        public DateTime StartDate { get; set; }
        public string LoanTypeName { get; set; }
    }
}