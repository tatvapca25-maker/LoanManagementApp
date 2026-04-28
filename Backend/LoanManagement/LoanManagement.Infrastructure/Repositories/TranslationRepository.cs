using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Domain.Models;
using Microsoft.Extensions.Caching.Memory;
using System.Data;

namespace LoanManagement.Infrastructure.Repositories
{
    public class TranslationRepository : ITranslationRepository
    {
		private readonly ISqlDataAccess _db;
		private readonly IMemoryCache _cache;
		private const string CacheKeyPrefix = "translations_";
		private const string VersionCacheKey = "translations_version";

		public TranslationRepository(ISqlDataAccess db, IMemoryCache cache)
		{
			_db = db;
			_cache = cache;
		}

		public async Task<IEnumerable<AppTranslation>> GetAsync(string? modules = null, CancellationToken cancellationToken = default)
		{
			string cacheKey = $"{CacheKeyPrefix}{modules ?? "all"}";

			var dbVersion = await _db.QuerySingleAsync<DateTime, dynamic>(
				"App.Translations_GetVersion",
				new { },
				CommandType.StoredProcedure
			);

			var cachedVersion = _cache.Get<DateTime?>(VersionCacheKey);

			// If version changed → invalidate cache
			if (cachedVersion == null || cachedVersion != dbVersion)
			{
				_cache.Remove(cacheKey);
				_cache.Set(VersionCacheKey, dbVersion);
			}

			// Try cache again
			if (_cache.TryGetValue(cacheKey, out IEnumerable<AppTranslation>? cached) && cached != null)
			{
				return cached;
			}

			var result = await _db.QueryAsync<AppTranslation, dynamic>(
				"App.Translations_Get",
				new { Modules = modules },
				CommandType.StoredProcedure,
				cancellationToken: cancellationToken
			);

			_cache.Set(cacheKey, result, TimeSpan.FromDays(30));

			return result;
		}
	}
}
