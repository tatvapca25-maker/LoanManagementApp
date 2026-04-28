namespace LoanManagement.Application.Interfaces.Services
{
	public interface ITranslationService
	{
		Task<Dictionary<string, string>> GetAsync(string? modules, CancellationToken cancellationToken = default);
	}
}
