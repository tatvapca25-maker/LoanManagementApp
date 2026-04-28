namespace LoanManagement.Domain.Models;

public class LoanType : BaseModel
{
    public int LoanTypeId { get; set; }

    public string Name { get; set; } = null!;

    public string? Description { get; set; }
}
