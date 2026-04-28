namespace LoanManagement.Domain.Models.Loans;

public class CollateralType
{
    public int CollateralTypeId { get; set; }

    public string? Name { get; set; }

    public ICollection<Collateral> Collaterals { get; set; } = new List<Collateral>();
}
