namespace LoanManagement.Application.DTOs.Report
{
    public class LoanClosureDto
    {
        public required Guid LoanId { get; set; }
        public required string AccountNumber { get; set; }
        public required string FullName { get; set; }
        public required decimal PrincipalAmount { get; set; }
        public required DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public decimal TotalPaid { get; set; }
    }
}