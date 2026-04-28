namespace LoanManagement.Domain.Models.Payments
{
    public class Payment
    {
        public Guid? PaymentId { get; set; }
        public Guid LoanId { get; set; }
        public decimal PaymentAmount { get; set; }
        public decimal InterestPaid { get; set; }
        public DateTime PaymentDate { get; set; }
        public string? PaymentMode { get; set; }
        public string? ReferenceNo { get; set; }
        public DateTime LoanStartDate { get; set; }
        public Guid LoginId { get; set; } = Guid.Empty;
	}
}