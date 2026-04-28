using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Application.DTOs.Report
{
    public class DailyCollectionRequest
    {
        [Required]
        public DateTime FromDate { get; set; } = DateTime.Today;

        [Required]
        public DateTime ToDate { get; set; } = DateTime.Today;
    }

    public class LoanStatusReportRequest
    {
        public int? Status { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public int? PageNumber { get; set; }
        public int? PageSize { get; set; }
    }

    public class OutstandingLoansRequest
    {
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public int? Status { get; set; }
    }
}
