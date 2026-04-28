using LoanManagement.Domain.Models.Users;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface IUserRepository
    {
        Task<Guid> AddEditAsync(AddEditRequestModel user, CancellationToken cancellationToken = default);
        Task<bool> CheckEmailExistsAsync(string emailId, Guid? userId = null, CancellationToken cancellationToken = default);
        Task<IEnumerable<GetAllResponseModel>> GetAllAsync(GetAllRequestModel request, CancellationToken cancellationToken = default);
        Task<GetAllResponseModel?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default);
        Task<bool> DeleteAsync(Guid userId, CancellationToken cancellationToken = default);
    }
}

