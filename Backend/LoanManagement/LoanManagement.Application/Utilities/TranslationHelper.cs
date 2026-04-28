using LoanManagement.Domain.Models;
using Newtonsoft.Json;

namespace LoanManagement.Application.Utilities
{
	public static class TranslationHelper
	{
		public static string? GetValue(IEnumerable<AppTranslation> translations, string key, string lang)
		{
			// Try specific language
			var translation = translations.FirstOrDefault(t => t.Key == key && t.Language == lang);
			if (translation != null) return translation.Value;

			// Fallback to English
			if (lang != "en")
			{
				translation = translations.FirstOrDefault(t => t.Key == key && t.Language == "en");
				if (translation != null) return translation.Value;
			}

			return null;
		}

		public static Dictionary<string, string> ToDictionary(IEnumerable<AppTranslation> translations, string lang)
		{
			// Get all keys first
			var result = new Dictionary<string, string>();

			foreach (var t in translations)
			{
				var value = GetValueFromJson(t.Value, lang);

				if (!string.IsNullOrEmpty(value))
				{
					result[t.Key] = value!;
				}
			}
			return result;
		}

		public static string? GetValueFromJson(string json, string lang)
		{
			if (string.IsNullOrWhiteSpace(json))
				return null;

			try
			{
				var dict = JsonConvert.DeserializeObject<Dictionary<string, string>>(json);

				if (dict == null || dict.Count == 0)
					return null;

				lang = lang?.ToLower() ?? "en";

				// 1️ Try requested language
				if (dict.TryGetValue(lang, out var value) && !string.IsNullOrWhiteSpace(value))
					return value;

				// 2️ Fallback to English
				if (dict.TryGetValue("en", out var enValue))
					return enValue;
			}
			catch
			{
				// Optional: log invalid JSON
			}

			return null;
		}
	}
}
