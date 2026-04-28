namespace LoanManagement.Domain.Models;

public partial class AuditLog
{
    public int AuditId { get; set; }

    public Guid UserId { get; set; }

    public string? Action { get; set; }

    public string? EntityName { get; set; }

    public Guid? EntityId { get; set; }

    public string? Payload { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid CreatedBy { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public Guid? UpdatedBy { get; set; }
}
