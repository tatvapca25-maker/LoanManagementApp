using LoanManagement.Application.Common;
using LoanManagement.Domain.Enums;
using System;

namespace LoanManagement.Application.DTOs.Loan
{
    public class LoanFilterDto : BasePagedRequest
    {       
        public string? SearchText { get; set; }
        public LoanStatus? Status { get; set; }
        [EncryptedId]
        public Guid? CustomerId { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
	}
}
