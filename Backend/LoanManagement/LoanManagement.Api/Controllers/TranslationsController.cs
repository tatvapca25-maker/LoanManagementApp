using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LoanManagement.Api.Controllers
{
    [Route("api/[controller]")]
	[Authorize]
    [ApiController]
    public class TranslationsController : ControllerBase
    {
        private readonly ITranslationService _translationService;

        public TranslationsController(ITranslationService translationService)
        {
			_translationService = translationService;
		}

		[HttpGet]
		public async Task<IActionResult> GetTranslations(
		[FromQuery] string? modules = null, 
		CancellationToken cancellationToken = default)
		{
			Dictionary<string,string> result = await _translationService.GetAsync(modules, cancellationToken);

			return Ok(result);
		}
	}
}
