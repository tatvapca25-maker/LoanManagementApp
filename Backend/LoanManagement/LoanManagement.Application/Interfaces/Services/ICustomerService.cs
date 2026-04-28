using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Loan;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface ICustomerService
    {
        Task<ApiResponse<PagedList<CustomerResponseDto>>> GetAllCustomersAsync(CustomerFilterDto filter);
        Task<ApiResponse<CustomerResponseDto>> GetCustomerByIdAsync(Guid id);
        Task<ApiResponse<IEnumerable<LoanResponseDto>>> GetCustomerLoansAsync(Guid customerId);
        Task<ApiResponse<CustomerResponseDto>> CreateCustomerAsync(CustomerCreateDto dto);
        Task<ApiResponse<bool>> UpdateCustomerAsync(Guid id, CustomerUpdateDto dto);
        Task<ApiResponse<bool>> DeleteCustomerAsync(Guid id);
        Task<ApiResponse<IEnumerable<CustomerDropdownDto>>> GetCustomerDropdownAsync();
        Task<ApiResponse<IEnumerable<string>>> SearchCitiesAsync(string query);
        Task<ApiResponse<IEnumerable<LoanResponseDto>>> GetMyLoansAsync();
    }
}
