using System;

namespace LoanManagement.Application.DTOs.Report
{
    public class OutstandingLoanDto
    {
        public Guid LoanId { get; set; }
        public string AccountNumber { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public string Mobile { get; set; } = string.Empty;
        public decimal PrincipalAmount { get; set; }
        public decimal TotalPrincipalPaid { get; set; }
        public decimal TotalInterestPaid { get; set; }
        public decimal OutstandingPrincipal { get; set; }
        public decimal TotalPaidAmount { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int OverdueDays { get; set; }
        public string LoanStatus { get; set; } = string.Empty;
    }
}
