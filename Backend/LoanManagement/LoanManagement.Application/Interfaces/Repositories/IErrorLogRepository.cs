using LoanManagement.Application.Common;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface IErrorLogRepository
    {
        Task LogErrorAsync(ErrorLogDto errorLog, CancellationToken cancellationToken = default);
    }
}
