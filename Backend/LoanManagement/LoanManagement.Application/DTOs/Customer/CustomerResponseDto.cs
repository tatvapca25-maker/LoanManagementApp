using LoanManagement.Domain.Enums;

namespace LoanManagement.Application.DTOs.Customer
{
    public class CustomerResponseDto
    {
        public Guid CustomerId { get; set; }
        public string FullName { get; set; } = null!;
        public string Mobile { get; set; } = null!;
        public string? Address { get; set; }
        public string? City { get; set; }
        public int ActiveLoans { get; set; }

		public bool IsActive { get; set; }
        public LanguageCode LanguageCode { get; set; }
    }
}
