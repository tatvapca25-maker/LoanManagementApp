namespace LoanManagement.Domain.Models.Loans;

public class Collateral : BaseModel
{
	public Guid CollateralId { get; set; }

	public Guid LoanId { get; set; }

	public string? Description { get; set; }

	public ICollection<CollateralMedia>? Media { get; set; }
}
