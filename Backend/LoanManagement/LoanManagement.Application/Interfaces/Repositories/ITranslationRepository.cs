using LoanManagement.Domain.Models;

namespace LoanManagement.Application.Interfaces.Repositories
{
    public interface ITranslationRepository
    {
		Task<IEnumerable<AppTranslation>> GetAsync(string? modules = null, CancellationToken cancellationToken = default);
	}
}
