using LoanManagement.Application.DTOs.Customer;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Domain.Models;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class CustomerRepository : ICustomerRepository
    {
        private readonly ISqlDataAccess _db;

        public CustomerRepository(ISqlDataAccess db)
        {
            _db = db;
        }

        public async Task<IEnumerable<Customer>> GetAllCustomersAsync(CustomerFilterDto filter)
        {
            var parameters = new
            {
                filter.SearchText,
                filter.FromDate,
                filter.ToDate,
                filter.StartRowIndex,
                filter.EndRowIndex,
                filter.SortExpression,
                filter.SortDirection                
            };

            var result = await _db.QueryAsync<Customer, dynamic>(
                "Core.Customer_GetAll",
                parameters,
                CommandType.StoredProcedure);

            return result.ToList();
		}

        public async Task<Customer?> GetCustomerByIdAsync(Guid id)
        {
            return await _db.QuerySingleAsync<Customer, dynamic>(
                "Core.Customer_GetById",
                new { Id = id },
                CommandType.StoredProcedure);
        }

        public async Task<Guid> AddCustomerAsync(CustomerCreateDto dto, Guid loginId)
        {
            var parameters = new
            {
                CustomerId = (Guid?)null,
                dto.FullName,
                dto.Mobile,
                dto.Address,
                dto.City,
                LoginId = loginId,
                LanguageCode = dto.LanguageCode
			};

            return await _db.QuerySingleAsync<Guid, dynamic>(
                "Core.Customer_AddEdit",
                parameters,
                CommandType.StoredProcedure);
        }

        public async Task UpdateCustomerAsync(Guid customerId, CustomerUpdateDto dto, Guid loginId)
        {
            var parameters = new
            {
                CustomerId = customerId,
                dto.FullName,
                dto.Mobile,
                dto.Address,
                dto.City,
                LoginId = loginId,
				LanguageCode = dto.LanguageCode
			};

            await _db.ExecuteAsync(
                "Core.Customer_AddEdit",
                parameters,
                CommandType.StoredProcedure);
        }

        public async Task DeleteCustomerAsync(Guid customerId, Guid loginId)
        {
            var parameters = new
            {
                CustomerId = customerId,
                DeletedBy = loginId
            };

            await _db.ExecuteAsync(
                "Core.Customer_Delete",
                parameters,
                CommandType.StoredProcedure);
        }

        public async Task<bool> UpdateStatusAsync(Guid customerId, bool isActive, Guid loginId)
        {
            var parameters = new
            {
                CustomerId = customerId,
                IsActive = isActive,
                LoginId = loginId
            };

            var result = await _db.ExecuteAsync(
                "Core.Customer_ToggleStatus",
                parameters,
                CommandType.StoredProcedure);

            return result > 0;
        }

        public async Task<Guid> IsMobileExistsAsync(string mobile, Guid? excludeCustomerId = null)
        {
            var parameters = new
            {
                Mobile = mobile,
                CustomerId = excludeCustomerId
            };

            var result = await _db.QuerySingleAsync<Guid?, dynamic>(
                "Core.Customer_IsMobileExists",
                parameters,
                CommandType.StoredProcedure);

            return result ?? Guid.Empty;
        }

        public async Task<IEnumerable<string>> SearchCitiesAsync(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return Enumerable.Empty<string>();

            var results = await _db.QueryAsync<string, dynamic>(
                "Core.Customer_GetCitiesByQuery",
                new { Query = query },
                CommandType.StoredProcedure);

            return results ?? Enumerable.Empty<string>();
        }

        public async Task<IEnumerable<CustomerDropdownDto>> GetCustomerDropdownAsync()
        {
            return await _db.QueryAsync<CustomerDropdownDto, dynamic>(
				"[Core].[Customer_GetNameAndID]",null,CommandType.StoredProcedure);
        }
    }
}
