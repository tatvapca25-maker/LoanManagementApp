namespace LoanManagement.Application.DTOs.Report
{
    public class CustomerTransactionHistoryDto
    {
        public required string FullName { get; set; }
        public required Guid LoanId { get; set; }
        public required string AccountNumber { get; set; }
        public required Guid PaymentId { get; set; }
        public required DateTime PaymentDate { get; set; }
        public required decimal InterestPaid { get; set; }
        public string? PaymentMode { get; set; }
        public string? ReferenceNo { get; set; }
    }
}