using LoanManagement.Domain.Enums;

namespace LoanManagement.Application.DTOs.Loan
{
    public class LoanDto
    {
        //public Guid? LoanId { get; set; }
        public Guid CustomerId { get; set; }
        public int LoanTypeId { get; set; }
        public string? AccountNumber { get; set; }
        public decimal PrincipalAmount { get; set; }
        public decimal InterestRate { get; set; }
        public DateTime StartDate { get; set; }
        public LoanStatus Status { get; set; } = LoanStatus.Active;

        // Collateral
        public string? Description { get; set; }

        // Media
        public List<CollateralMediaDto>? Media { get; set; }
    }
}
