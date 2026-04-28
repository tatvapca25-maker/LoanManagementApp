using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Utilities;
using LoanManagement.Domain.Models;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Localization;
using System.Globalization;
using System.Text.Json;
using System.Collections.Concurrent;

namespace LoanManagement.Api.Localization
{
    public class HybridStringLocalizer : IStringLocalizer
    {
		private readonly ITranslationRepository _repository;
		private readonly IMemoryCache _cache;
        private readonly IWebHostEnvironment _env;

        //Thread Safe, Static caching, high performance
        private static readonly ConcurrentDictionary<string, JsonElement> _jsonTranslations = new();

		public HybridStringLocalizer(
            ITranslationRepository repository, 
            IMemoryCache cache,
            IWebHostEnvironment env)
		{
			_repository = repository;
			_cache = cache;
            _env = env;
            LoadJsonTranslations();
		}

        private void LoadJsonTranslations()
        {
            if (_jsonTranslations.IsEmpty)
            {
                var localizationPath = Path.Combine(_env.WebRootPath, "localization");
                var enPath = Path.Combine(localizationPath, "en.json");
                var hiPath = Path.Combine(localizationPath, "hi.json");

                if (File.Exists(enPath))
                {
                    try { _jsonTranslations["en"] = JsonDocument.Parse(File.ReadAllText(enPath)).RootElement; } catch { }
                }
                if (File.Exists(hiPath))
                {
                    try { _jsonTranslations["hi"] = JsonDocument.Parse(File.ReadAllText(hiPath)).RootElement; } catch { }
                }
            }
        }

		public LocalizedString this[string name]
		{
			get
			{
				var value = GetValue(name);
                return new LocalizedString(name, value ?? name, value == null);
			}
		}

		public LocalizedString this[string name, params object[] arguments]
		{
			get
			{
				var value = GetValue(name);
                if (value != null)
                {
                    var formatted = string.Format(value, arguments);
				    return new LocalizedString(name, formatted, false);
                }
				return new LocalizedString(name, name, true);
			}
		}

		public IEnumerable<LocalizedString> GetAllStrings(bool includeParentCultures)
		{
			var lang = CultureInfo.CurrentCulture.TwoLetterISOLanguageName;
			var translations = GetCachedTranslations();
            
            // From DB
            var strings = translations.Where(t => t.Language == lang)
                                      .Select(t => new LocalizedString(t.Key, t.Value, false))
                                      .ToList();
            
            // Note: JSON strings are nested and harder to flatten for GetAllStrings, 
            // but usually this method is used for list views or debugging.
            return strings;
		}

		private string? GetValue(string key)
		{
			var lang = CultureInfo.CurrentCulture.TwoLetterISOLanguageName;

            // 1. Try JSON files first
            var jsonValue = GetFromJson(lang, key);
            if (jsonValue != null) return jsonValue;

            // 2. Try Database
			var translations = GetCachedTranslations();
			var dbValue = TranslationHelper.GetValue(translations, key, lang);
            if (dbValue != null) return dbValue;

            // 3. Fallback to English JSON if current is not English
            if (lang != "en")
            {
                return GetFromJson("en", key);
            }

			return null;
		}

        private string? GetFromJson(string lang, string key)
        {
            if (!_jsonTranslations.TryGetValue(lang, out var root)) return null;

            var parts = key.Split('.');
            JsonElement current = root;
            foreach (var part in parts)
            {
                if (current.ValueKind == JsonValueKind.Object && current.TryGetProperty(part, out var next))
                    current = next;
                else
                    return null;
            }
            return current.ValueKind == JsonValueKind.String ? current.GetString() : null;
        }

		private List<AppTranslation> GetCachedTranslations()
		{
			const string cacheKey = "translations_all";

			if (!_cache.TryGetValue(cacheKey, out List<AppTranslation>? translations))
			{
                try {
				    translations = _repository.GetAsync().Result.ToList();
				    _cache.Set(cacheKey, translations, TimeSpan.FromMinutes(30));
                } catch {
                    return new List<AppTranslation>();
                }
			}

			return translations ?? new List<AppTranslation>();
		}
	}
}
