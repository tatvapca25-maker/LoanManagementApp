using LoanManagement.Domain.Enums;
using System;

namespace LoanManagement.Application.DTOs.Customer
{
    public class CustomerCreateDto
    {
        public string FullName { get; set; } = null!;
        public string Mobile { get; set; } = null!;
        public string? Address { get; set; }
        public string? City { get; set; }
        public LanguageCode LanguageCode { get; set; } = LanguageCode.en;
	}
}
