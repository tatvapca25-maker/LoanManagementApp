using System;

namespace LoanManagement.Domain.Models.Report
{
    public class LoanStatusReport
    {
        public Guid LoanId { get; set; }
        public string AccountNumber { get; set; }
        public string FullName { get; set; }
        public decimal PrincipalAmount { get; set; }
        public decimal InterestRate { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string Status { get; set; }
    }
}
