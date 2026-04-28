using LoanManagement.Application.DTOs.LoanType;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Domain.Models;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class LoanTypeRepository : ILoanTypeRepository
    {
        private readonly ISqlDataAccess _db;

        public LoanTypeRepository(ISqlDataAccess db)
        {
            _db = db;
        }

        public async Task<IEnumerable<LoanType>> GetAllAsync(LoanTypeFilterDto filter, CancellationToken cancellationToken = default)
        {
            object parameters = new
            {
                filter.LoanTypeId,
                filter.Name,
                filter.StartRowIndex,
                filter.EndRowIndex,
                filter.SortExpression,
                filter.SortDirection
            };

            IEnumerable<LoanTypeWithTotal> result = await _db.QueryAsync<LoanTypeWithTotal, dynamic>("Fin.LoanType_GetAll", parameters, CommandType.StoredProcedure, cancellationToken);
            
            List<LoanType> items = result.Select(x => new LoanType
            {
                LoanTypeId = x.LoanTypeId,
                Name = x.Name,
                Description = x.Description
            }).ToList();

            return items;
        }

        private class LoanTypeWithTotal : LoanType
        {
            public int TotalRecords { get; set; }
        }

        public async Task<LoanType?> GetByIdAsync(int loanTypeId, CancellationToken cancellationToken = default)
        {
            return await _db.QuerySingleAsync<LoanType, dynamic>("Fin.LoanType_GetById", new { LoanTypeId = loanTypeId }, CommandType.StoredProcedure, cancellationToken);
        }

        public async Task<int> AddEditAsync(int? loanTypeId, LoanTypeDto dto, Guid loginId, CancellationToken cancellationToken = default)
        {
            object parameters = new
            {
                LoanTypeId = loanTypeId,
                dto.Name,
                dto.Description,
                LoginId = loginId
            };
            int id = await _db.QuerySingleAsync<int, dynamic>("Fin.LoanType_AddEdit", parameters, CommandType.StoredProcedure, cancellationToken);
            return id;
        }
    }
}
