using LoanManagement.Domain.Enums;
using System;

namespace LoanManagement.Application.DTOs.Loan
{
    public class LoanResponseDto
    {
        public Guid LoanId { get; set; }
        public Guid CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public int LoanTypeId { get; set; }
        public string LoanTypeName { get; set; } = string.Empty;
        public string AccountNumber { get; set; } = string.Empty;
        public decimal PrincipalAmount { get; set; }
        public decimal OutstandingPrincipal { get; set; }
        public decimal InterestRate { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? EndDate { get; set; }
        public LoanStatus Status { get; set; }
        public Guid CollateralId { get; set; }
        public string Description { get; set; } = string.Empty;
        public List<CollateralMediaDto> Media { get; set; } = new List<CollateralMediaDto>();
        public List<LoanPaymentDto> Payments { get; set; } = new List<LoanPaymentDto>();
    }
}
