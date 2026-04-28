using LoanManagement.Application.Common;
using System;

namespace LoanManagement.Application.DTOs.Customer
{
    public class CustomerFilterDto : BasePagedRequest
    {
        public string? SearchText { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public Guid? LoginId { get; set; }
    }
}
