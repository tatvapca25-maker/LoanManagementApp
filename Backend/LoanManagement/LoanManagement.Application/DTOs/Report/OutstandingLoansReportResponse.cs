using System.Collections.Generic;

namespace LoanManagement.Application.DTOs.Report
{
    public class OutstandingLoansReportResponse
    {
        public OutstandingLoansSummary Summary { get; set; } = new();
        public IEnumerable<OutstandingLoanDto> Data { get; set; } = new List<OutstandingLoanDto>();
    }

    public class OutstandingLoansSummary
    {
        public decimal TotalOutstanding { get; set; }
        public decimal TotalPrincipalPaid { get; set; }
        public decimal TotalInterestPaid { get; set; }
        public int TotalLoans { get; set; }
    }
}
