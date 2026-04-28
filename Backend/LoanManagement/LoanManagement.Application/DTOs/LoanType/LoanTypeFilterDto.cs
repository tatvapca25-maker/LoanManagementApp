using LoanManagement.Application.Common;

namespace LoanManagement.Application.DTOs.LoanType
{
    public class LoanTypeFilterDto : BasePagedRequest
    {
        // Add any future filter properties here
        public int? LoanTypeId { get; set; }
        public string? Name { get; set; }
    }
}
