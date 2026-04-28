using System;

namespace LoanManagement.Application.DTOs.Loan
{
    public class LoanPaymentDto
    {
        public Guid PaymentId { get; set; }
        public decimal InterestPaid { get; set; }
        public decimal PrincipalPaid { get; set; }
        public decimal PaymentAmount { get; set; }
        public DateTime PaymentDate { get; set; }
        public string? PaymentMode { get; set; }
        public DateTime LoanStartDate { get; set; }
    }
}
