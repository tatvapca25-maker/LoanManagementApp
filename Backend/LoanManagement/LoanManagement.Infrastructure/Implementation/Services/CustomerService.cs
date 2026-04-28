using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application.Mapper;
using LoanManagement.Domain.Enums;
using LoanManagement.Domain.Models;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Common.Constants;
using System.Text.RegularExpressions;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class CustomerService(ICustomerRepository _customerRepository,
                                ILoanRepository _loanRepository,
                                ICurrentUserProvider _currentUserProvider,
                                IApiResponseHelper _response) : ICustomerService
    {
        private static readonly Regex MobileRegex = new(@"^\+?\d{7,15}$", RegexOptions.Compiled);

        public async Task<ApiResponse<PagedList<CustomerResponseDto>>> GetAllCustomersAsync(CustomerFilterDto filter)
        {
            // validate pagination
            if (filter != null)
            {
                if (filter.PageNumber <= 0)
                    return _response.Failure<PagedList<CustomerResponseDto>>(Constant.Customer.InvalidPageNumber);

                if (filter.PageSize < 1 || filter.PageSize > 100)
                    return _response.Failure<PagedList<CustomerResponseDto>>(Constant.Customer.InvalidPageSize);
            }

			IEnumerable<Customer> pagedCustomers = await _customerRepository.GetAllCustomersAsync(filter);
            
            var response = new PagedList<CustomerResponseDto>
            {
                Items = pagedCustomers.Select(CustomerMapper.MapToResponseDto).ToList(),
                TotalCount = pagedCustomers.FirstOrDefault()?.TotalRecords ?? 0,
                Page = filter.PageNumber,
                PageSize = filter.PageSize
            };

            return _response.Success(response);
        }

        public async Task<ApiResponse<CustomerResponseDto>> GetCustomerByIdAsync(Guid id)
        {
            if (id == Guid.Empty)
                return _response.Failure<CustomerResponseDto>(Constant.Customer.InvalidGuid);

            var customer = await _customerRepository.GetCustomerByIdAsync(id);
            if (customer == null)
                return _response.Failure<CustomerResponseDto>(Constant.Customer.NotFound);

            return _response.Success(CustomerMapper.MapToResponseDto(customer));
        }

        public async Task<ApiResponse<IEnumerable<LoanResponseDto>>> GetCustomerLoansAsync(Guid customerId)
        {
            if (customerId == Guid.Empty)
                return _response.Failure<IEnumerable<LoanResponseDto>>(Constant.Customer.InvalidGuid);

            var customer = await _customerRepository.GetCustomerByIdAsync(customerId);
            if (customer == null)
                return _response.Failure<IEnumerable<LoanResponseDto>>(Constant.Customer.NotFound);

            var loans = await _loanRepository.GetLoansByCustomerIdAsync(customerId);
            var mapped = loans.Select(CustomerMapper.MapToLoanResponseDto).ToList();
            return _response.Success<IEnumerable<LoanResponseDto>>(mapped);
        }

        public async Task<ApiResponse<CustomerResponseDto>> CreateCustomerAsync(CustomerCreateDto dto)
        {
            if (dto == null)
                return _response.Failure<CustomerResponseDto>(Constant.Common.ValidationFailed);

            InputSanitizer.TrimAllStrings(dto);

            var errors = ValidateCustomerDto(dto.FullName, dto.Mobile);
            if (errors.Any())
                return _response.Failure<CustomerResponseDto>(Constant.Common.ValidationFailed, errors);

            var existingCustomerId = await _customerRepository.IsMobileExistsAsync(dto.Mobile, null);
            if (existingCustomerId != Guid.Empty)
                return _response.Failure<CustomerResponseDto>(Constant.Customer.DuplicateMobile);

            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            var customerId = await _customerRepository.AddCustomerAsync(dto, loginId);

            var customer = await _customerRepository.GetCustomerByIdAsync(customerId);
            return _response.Success(CustomerMapper.MapToResponseDto(customer!));
        }

        public async Task<ApiResponse<bool>> UpdateCustomerAsync(Guid id, CustomerUpdateDto dto)
        {
            if (id == Guid.Empty)
                return _response.Failure<bool>(Constant.Customer.InvalidGuid);

            if (dto == null)
                return _response.Failure<bool>(Constant.Common.ValidationFailed);

            InputSanitizer.TrimAllStrings(dto);

            var errors = ValidateCustomerDto(dto.FullName, dto.Mobile);
            var validation = _response.FromValidation(errors, () => true);
            if (!validation.Success)
                return validation;

            var existing = await _customerRepository.GetCustomerByIdAsync(id);
            if (existing == null)
                return _response.Failure<bool>(Constant.Customer.NotFound);

            var existingCustomerId = await _customerRepository.IsMobileExistsAsync(dto.Mobile, id);
            if (existingCustomerId != Guid.Empty)
                return _response.Failure<bool>(Constant.Customer.DuplicateMobile);

            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            await _customerRepository.UpdateCustomerAsync(id, dto, loginId);

            return _response.Success(true, Constant.Customer.Updated);
        }

        public async Task<ApiResponse<bool>> DeleteCustomerAsync(Guid id)
        {
            if (id == Guid.Empty)
                return _response.Failure<bool>(Constant.Customer.InvalidGuid);

            var existing = await _customerRepository.GetCustomerByIdAsync(id);
            if (existing == null)
                return _response.Failure<bool>(Constant.Customer.NotFound);

            // Only check for active loans if we are about to deactivate an active customer
            if (existing.IsActive)
            {
                var loans = await _loanRepository.GetLoansByCustomerIdAsync(id);
                if (loans.Any(l => l.Status == LoanStatus.Active))
                {
                    return _response.Failure<bool>(Constant.Customer.HasActiveLoans);
                }
            }

            var loginId = _currentUserProvider.GetCurrentUser().UserId;
            await _customerRepository.DeleteCustomerAsync(id, loginId);

            return _response.Success(true, Constant.Customer.Deleted);
        }

        public async Task<ApiResponse<IEnumerable<string>>> SearchCitiesAsync(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return _response.Success(Enumerable.Empty<string>());

            var results = await _customerRepository.SearchCitiesAsync(query);
            return _response.Success(results ?? Enumerable.Empty<string>());
        }

        public async Task<ApiResponse<IEnumerable<CustomerDropdownDto>>> GetCustomerDropdownAsync()
        {
            IEnumerable<CustomerDropdownDto> dropdownList = await _customerRepository.GetCustomerDropdownAsync();
            return _response.Success(dropdownList);
        }
        public async Task<ApiResponse<IEnumerable<LoanResponseDto>>> GetMyLoansAsync()
        {
            var current = _currentUserProvider.GetCurrentUser();
            if (current == null || current.UserId == Guid.Empty)
                return _response.Failure<IEnumerable<LoanResponseDto>>(Constant.Common.UnexpectedError);

            var loans = await _loanRepository.GetLoansByCustomerIdAsync(current.UserId);
            var mapped = loans.Select(CustomerMapper.MapToLoanResponseDto).ToList();
            return _response.Success<IEnumerable<LoanResponseDto>>(mapped);
        }

        private List<string> ValidateCustomerDto(string fullName, string mobile)
        {
            var errors = new List<string>();
            if (string.IsNullOrWhiteSpace(fullName))
                errors.Add(Constant.Customer.FullNameRequired);
            else if (fullName.Length > 250)
                errors.Add(Constant.Customer.FullNameTooLong);

            if (string.IsNullOrWhiteSpace(mobile))
                errors.Add(Constant.Customer.MobileRequired);
            else if (!MobileRegex.IsMatch(mobile))
                errors.Add(Constant.Customer.InvalidMobileFormat);

            return errors;
        }
    }
}
