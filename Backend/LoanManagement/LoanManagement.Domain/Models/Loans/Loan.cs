using LoanManagement.Domain.Enums;
using LoanManagement.Domain.Models.Payments;

namespace LoanManagement.Domain.Models.Loans;

public class Loan : BaseModel
{ 
    public Guid? LoanId { get; set; }

    public Guid CustomerId { get; set; }

    public int LoanTypeId { get; set; }

    public string? AccountNumber { get; set; }

    public decimal PrincipalAmount { get; set; }

    public decimal InterestRate { get; set; }

    public DateTime StartDate { get; set; }

    public DateTime? EndDate { get; set; }

    public LoanStatus Status { get; set; } = LoanStatus.Active;

    public ICollection<Collateral>? Collaterals { get; set; }

    public Customer Customer { get; set; } = null!;

    public LoanType LoanType { get; set; } = null!;

    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
