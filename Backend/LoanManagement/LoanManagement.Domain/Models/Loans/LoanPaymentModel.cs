using System;

namespace LoanManagement.Domain.Models.Loans
{
    public class LoanPaymentModel
    {
        public Guid LoanId { get; set; }
        public Guid PaymentId { get; set; }
        public decimal InterestPaid { get; set; }
        public decimal PrincipalPaid { get; set; }
        public decimal PaymentAmount { get; set; }
        public DateTime PaymentDate { get; set; }
        public string? PaymentMode { get; set; }
        public DateTime LoanStartDate { get; set; }
        public string? ReferenceNo { get; set; }
	}
}
