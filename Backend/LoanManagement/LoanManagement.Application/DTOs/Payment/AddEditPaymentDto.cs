using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Application.DTOs.Payment
{
    public class AddEditPaymentDto
    {
        public Guid LoanId { get; set; }
        public decimal PaymentAmount { get; set; }
        public decimal InterestPaid { get; set; }
        public DateTime PaymentDate { get; set; }
        public string? PaymentMode { get; set; }
        [MaxLength(100)]
        public string? ReferenceNo { get; set; }
        public DateTime LoanStartDate { get; set; }
    }
}