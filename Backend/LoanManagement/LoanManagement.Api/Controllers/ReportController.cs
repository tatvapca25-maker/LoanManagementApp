using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Report;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LoanManagement.Api.Middlewares;

namespace LoanManagement.Api.Controllers
{
	[ApiController]
	[Authorize]
	[Route("api/[controller]")]
	public class ReportController : ControllerBase
	{
		private readonly IReportService _service;
		private readonly ICurrentUserProvider _currentUserProvider;
		private readonly Microsoft.Extensions.Logging.ILogger<ReportController> _logger;

		public ReportController(IReportService service, ICurrentUserProvider currentUserProvider, Microsoft.Extensions.Logging.ILogger<ReportController> logger)
		{
			_service = service;
			_currentUserProvider = currentUserProvider;
			_logger = logger;
		}		

        [HttpGet("dailycollection")]
        public async Task<IActionResult> GetDailyCollection([FromQuery] DailyCollectionRequest request, [FromQuery(Name="UserId")][EncryptedGuid] Guid? userId, [FromQuery(Name="CustomerId")][EncryptedGuid] Guid? customerId, CancellationToken cancellationToken)
        {
            _logger.LogInformation("GetDailyCollection called: From={From} To={To} UserId={UserId} CustomerId={CustomerId}", request.FromDate, request.ToDate, userId, customerId);
            var data = await _service.GetDailyCollectionReportAsync(request, userId, customerId, cancellationToken);
            return Ok(ApiResponse<LoanManagement.Application.DTOs.Report.DailyCollectionReportResponse>.SuccessResponse(data));
        }

		[HttpGet("customerlist")]
        public async Task<IActionResult> GetCustomerList([FromQuery] LoanManagement.Application.DTOs.Customer.CustomerFilterDto request, [FromQuery(Name="UserId")][EncryptedGuid] Guid? userId, CancellationToken cancellationToken)
        {
            _logger.LogInformation("GetCustomerList called: Search={Search} From={From} To={To} UserId={UserId}", request.SearchText, request.FromDate, request.ToDate, userId);
            var data = await _service.GetCustomerListReportAsync(request, userId, cancellationToken);
            return Ok(ApiResponse<PagedList<LoanManagement.Domain.Models.Customer>>.SuccessResponse(data));
        }

		[HttpGet("loanstatus")]
		public async Task<IActionResult> GetLoanStatus([FromQuery] LoanStatusReportRequest request, CancellationToken cancellationToken)
		{
			var data = await _service.GetLoanStatusReportAsync(request, cancellationToken);
			return Ok(ApiResponse<PagedList<LoanManagement.Domain.Models.Report.LoanStatusReport>>.SuccessResponse(data));
		}

		[HttpGet("outstanding-loans")]
		public async Task<IActionResult> GetOutstandingLoans([FromQuery] OutstandingLoansRequest request, [FromQuery(Name="CustomerId")][EncryptedGuid] Guid? customerId, CancellationToken cancellationToken)
		{
			_logger.LogInformation("GetOutstandingLoans called: From={From} To={To} CustomerId={CustomerId} Status={Status}", request.FromDate, request.ToDate, customerId, request.Status);
			
			var data = await _service.GetOutstandingLoansReportAsync(request, customerId, cancellationToken);
			return Ok(ApiResponse<OutstandingLoansReportResponse>.SuccessResponse(data));
		}
	}
}
