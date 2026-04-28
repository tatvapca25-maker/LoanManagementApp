using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace LoanManagement.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : Controller
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> Summary(CancellationToken cancellationToken)
        {
            var response = await _dashboardService.GetSummaryAsync(cancellationToken);
            return Ok(response);
        }
    }
}
