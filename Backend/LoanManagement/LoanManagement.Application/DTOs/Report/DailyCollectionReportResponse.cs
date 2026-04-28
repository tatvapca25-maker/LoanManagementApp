using LoanManagement.Application.Common;

namespace LoanManagement.Application.DTOs.Report
{
    public class DailyCollectionReportResponse
    {
        public PagedList<DailyCollectionDto> Result { get; set; } = default!;

        public decimal TotalCollection { get; set; }

        public decimal TotalPrincipal { get; set; }

        public decimal TotalInterest { get; set; }
    }
}
