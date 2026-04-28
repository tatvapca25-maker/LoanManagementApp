using LoanManagement.Api.Middlewares;
using LoanManagement.Application.Common;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.DTOs.Loan;

namespace LoanManagement.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _customerService;

        public CustomerController(ICustomerService customerService)
        {
            _customerService = customerService;
        }

        // GET: api/customer
        [HttpGet]
        public async Task<IActionResult> GetCustomers([FromQuery] CustomerFilterDto filter)
        {
            ApiResponse<PagedList<CustomerResponseDto>> response = await _customerService.GetAllCustomersAsync(filter);
            
            return Ok(response);
        }

        // GET: api/customer/dropdown
        [HttpGet("list")]
        public async Task<IActionResult> GetCustomerDropdown()
        {
            ApiResponse<IEnumerable<CustomerDropdownDto>> response = await _customerService.GetCustomerDropdownAsync();
            return Ok(response);
        }

        // GET: api/customer/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetCustomerById([EncryptedGuid] Guid id)
        {
            ApiResponse<CustomerResponseDto> response = await _customerService.GetCustomerByIdAsync(id);
            
            return Ok(response);
        }

        // GET: api/customer/{id}/loans
        [HttpGet("{id}/loans")]
        public async Task<IActionResult> GetCustomerLoans([EncryptedGuid] Guid id)
        {
            ApiResponse<IEnumerable<LoanResponseDto>> response = await _customerService.GetCustomerLoansAsync(id);
            
            return Ok(response);
        }

        // POST: api/customer
        [HttpPost]
        public async Task<IActionResult> PostCustomer(CustomerCreateDto dto)
        {
            ApiResponse<CustomerResponseDto> response = await _customerService.CreateCustomerAsync(dto);

			return Ok(response);
		}

        // PUT: api/customer/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCustomer([EncryptedGuid] Guid id, CustomerUpdateDto dto)
        {
            ApiResponse<bool> response = await _customerService.UpdateCustomerAsync(id, dto);
            
            return Ok(response);
        }

        // DELETE: api/customer/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCustomer([EncryptedGuid] Guid id)
        {
            ApiResponse<bool> response = await _customerService.DeleteCustomerAsync(id);
            
            return Ok(response);
        }

        // GET: api/customer/searchCity?query=abc
        [HttpGet("searchCity")]
        public async Task<IActionResult> SearchCity([FromQuery(Name = "query")] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return Ok(Array.Empty<string>());

            var response = await _customerService.SearchCitiesAsync(query);

            var list = response?.Data?.ToList() ?? new List<string>();
            return Ok(list);
        }

        // GET: api/customer/myloans
        [HttpGet("myloans")]
        public async Task<IActionResult> GetMyLoans()
        {
            ApiResponse<IEnumerable<LoanResponseDto>> response = await _customerService.GetMyLoansAsync();
            return Ok(response);
        }
    }
}
