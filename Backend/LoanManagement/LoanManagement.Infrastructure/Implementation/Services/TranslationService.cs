using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application.Utilities;
using LoanManagement.Domain.Models;
using Microsoft.AspNetCore.Http;

namespace LoanManagement.Infrastructure.Implementation.Services
{
	public class TranslationService : ITranslationService
	{
		private readonly ITranslationRepository _repository;
		private readonly IHttpContextAccessor _httpContextAccessor;

		public TranslationService(ITranslationRepository repository, IHttpContextAccessor httpContextAccessor)
		{
			_repository = repository;
			_httpContextAccessor = httpContextAccessor;
		}

		public async Task<Dictionary<string, string>> GetAsync(string? modules, CancellationToken cancellationToken = default)
		{
			var lang = LanguageHelper.GetLanguage(_httpContextAccessor);

			IEnumerable<AppTranslation> translations = await _repository.GetAsync(modules, cancellationToken);

			return TranslationHelper.ToDictionary(translations, lang);
		}
	}
}
