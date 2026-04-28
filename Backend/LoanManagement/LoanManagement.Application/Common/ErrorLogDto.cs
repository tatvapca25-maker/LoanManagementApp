namespace LoanManagement.Application.Common
{
    public class ErrorLogDto
    {
        public string? LogType { get; set; }
        public string? LogMessage { get; set; }
        public string? StackTrace { get; set; }
        public string? AdditionalInfo { get; set; }
        public Guid? CreatedBy { get; set; }
    }
}
