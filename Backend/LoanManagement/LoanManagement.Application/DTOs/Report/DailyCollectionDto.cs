using System;

namespace LoanManagement.Application.DTOs.Report
{
    public class DailyCollectionDto
    {
        public DateTime? CollectionDate { get; set; }
        public string CustomerName { get; set; }
        public string Mobile { get; set; }
        public string City { get; set; }
        public string AccountNumber { get; set; }
        public decimal? PrincipalAmount { get; set; }
        public decimal? InterestRate { get; set; }
        public string LoanStatus { get; set; }
        public DateTime? PaymentDate { get; set; }
        public string PaymentMode { get; set; }
        public decimal? PaymentAmount { get; set; }
        public decimal? PrincipalPaid { get; set; }
        public decimal? InterestPaid { get; set; }
        public string CollectedBy { get; set; }
        public decimal? TotalCollectionPerDay { get; set; }
        public decimal? TotalPrincipalPerDay { get; set; }
        public decimal? TotalInterestPerDay { get; set; }
        
        // Note: aggregates moved to response wrapper; individual DTO remains as single row
    }
}
