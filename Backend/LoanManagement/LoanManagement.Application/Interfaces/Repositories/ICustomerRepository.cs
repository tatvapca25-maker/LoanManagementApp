using LoanManagement.Domain.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Customer;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface ICustomerRepository
    {
        Task<IEnumerable<Customer>> GetAllCustomersAsync(CustomerFilterDto filter);
        Task<Customer?> GetCustomerByIdAsync(Guid id);
        Task<Guid> AddCustomerAsync(CustomerCreateDto dto, Guid loginId);
        Task UpdateCustomerAsync(Guid customerId, CustomerUpdateDto dto, Guid loginId);
        Task DeleteCustomerAsync(Guid customerId, Guid loginId);       
        Task<bool> UpdateStatusAsync(Guid customerId, bool isActive, Guid loginId);
        Task<Guid> IsMobileExistsAsync(string mobile, Guid? excludeCustomerId = null);
        Task<IEnumerable<CustomerDropdownDto>> GetCustomerDropdownAsync();
        Task<IEnumerable<string>> SearchCitiesAsync(string query);
    }
}
