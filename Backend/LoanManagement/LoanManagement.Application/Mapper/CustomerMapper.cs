using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Domain.Models;
using LoanManagement.Domain.Models.Loans;

namespace LoanManagement.Application.Mapper
{
    public static class CustomerMapper
    {
        public static CustomerResponseDto MapToResponseDto(Customer customer)
        {
            if (customer == null) return null;

            return new CustomerResponseDto
            {
                CustomerId = customer.CustomerId,
                FullName = customer.FullName,
                Mobile = customer.Mobile,
                Address = customer.Address,
                City = customer.City,
                IsActive = customer.IsActive,
                ActiveLoans = customer.ActiveLoans,
                LanguageCode = customer.LanguageCode
			};
        }

        public static LoanResponseDto MapToLoanResponseDto(Loan loan)
        {
            if (loan == null) return null;

            return new LoanResponseDto
            {
                LoanId = loan.LoanId ?? Guid.Empty,
                AccountNumber = loan.AccountNumber,
                PrincipalAmount = loan.PrincipalAmount,
                InterestRate = loan.InterestRate,
                StartDate = loan.StartDate,
                EndDate = loan.EndDate,
                Status = loan.Status
            };
        }

        private static LoanResponseDto MapLoanToResponse(Loan loan)
        {
            if (loan == null) return null;

            return new LoanResponseDto
            {
                LoanId = loan.LoanId ?? Guid.Empty,
                CustomerId = loan.CustomerId,
                AccountNumber = loan.AccountNumber ?? string.Empty,
                PrincipalAmount = loan.PrincipalAmount,
                InterestRate = loan.InterestRate,
                StartDate = loan.StartDate,
                EndDate = loan.EndDate,
                Status = loan.Status
            };
        }
    }
}
