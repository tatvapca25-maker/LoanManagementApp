using LoanManagement.Application.DTOs.LoanType;
using LoanManagement.Domain.Models;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface ILoanTypeRepository
    {
        Task<IEnumerable<LoanType>> GetAllAsync(LoanTypeFilterDto filter, CancellationToken cancellationToken = default);
        Task<LoanType?> GetByIdAsync(int loanTypeId, CancellationToken cancellationToken = default);
        Task<int> AddEditAsync(int? loanTypeId, LoanTypeDto dto, Guid loginId, CancellationToken cancellationToken = default);
    }
}
