namespace LoanManagement.Application.DTOs.Dashboard
{
    public class DashboardSummaryDto
    {
        public int TotalLoans { get; set; }
        public int ActiveLoans { get; set; }
        public int ClosedLoans { get; set; }
        public int TotalCustomers { get; set; }
        public decimal TotalPrincipalDebt { get; set; }
    }
}
