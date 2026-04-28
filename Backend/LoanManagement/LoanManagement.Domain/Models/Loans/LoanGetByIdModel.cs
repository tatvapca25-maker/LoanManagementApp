using System;
using LoanManagement.Domain.Enums;

namespace LoanManagement.Domain.Models.Loans
{
    public class LoanGetByIdModel
    {
        public Guid LoanId { get; set; }
        public Guid CustomerId { get; set; }
        public required string FullName { get; set; }
        public int LoanTypeId { get; set; }
        public string? LoanTypeName { get; set; }
        public string AccountNumber { get; set; } = string.Empty;
        public decimal PrincipalAmount { get; set; }
        public decimal OutstandingPrincipal { get; set; }
        public decimal InterestRate { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime CreatedAt { get; set; }

        // Collateral fields returned by stored proc
        public Guid CollateralId { get; set; }
        public string? Description { get; set; }

        // Loan status as int in DB
        public LoanStatus? Status { get; set; }
    }
}
