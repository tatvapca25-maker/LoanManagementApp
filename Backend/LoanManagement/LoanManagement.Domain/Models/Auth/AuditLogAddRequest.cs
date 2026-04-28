namespace LoanManagement.Domain.Models.Auth
{
    public class AuditLogAddRequest
    {
        public string? Action { get; set; }
        public string? EntityName { get; set; }
        public Guid? EntityId { get; set; }
        public string? Payload { get; set; }
        public Guid LoginId { get; set; }
    }
}