using Microsoft.AspNetCore.Http;

namespace LoanManagement.Application.Utilities
{
	public static class LanguageHelper
	{
		public static string GetLanguage(IHttpContextAccessor httpContextAccessor)
		{
			var lang = httpContextAccessor.HttpContext?
				.Request.Headers["Accept-Language"]
				.FirstOrDefault();

			return string.IsNullOrWhiteSpace(lang) ? "en" : lang;
		}
	}
}
