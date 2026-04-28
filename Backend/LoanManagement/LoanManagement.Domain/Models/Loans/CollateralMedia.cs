namespace LoanManagement.Domain.Models.Loans;

public class CollateralMedia : BaseModel
{
    public Guid CollateralMediaId { get; set; }

    public Guid CollateralId { get; set; }

    public string FilePath { get; set; } = null!;

    public string OriginalName { get; set; } = null!;

    public string DisplayName { get; set; } = null!;
}
