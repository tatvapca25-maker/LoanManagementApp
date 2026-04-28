using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.LoanType;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LoanManagement.Api.Controllers
{
	[ApiController]
	[Authorize]
	[Route("api/[controller]")]
	public class LoanTypeController : ControllerBase
	{
		private readonly ILoanTypeService _service;

		public LoanTypeController(ILoanTypeService service)
		{
			_service = service;
		}

		[HttpGet]
		public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
		{
			// Return all data - use a default filter for now
			var filter = new LoanTypeFilterDto { PageNumber = 1, PageSize = int.MaxValue };
			ApiResponse<PagedList<LoanTypeResponseDto>> response = await _service.GetAllAsync(filter, cancellationToken);
			return Ok(response);
		}

		[HttpGet("{id:int}")]
		public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
		{
			ApiResponse<LoanTypeResponseDto> response = await _service.GetByIdAsync(id, cancellationToken);
			return Ok(response);
		}

		[HttpPost]
		[Authorize(Roles = "Admin")]
		public async Task<IActionResult> Add([FromBody] LoanTypeDto dto, CancellationToken cancellationToken)
		{
			ApiResponse<LoanTypeResponseDto> response = await _service.AddEditAsync(null, dto, cancellationToken);
			return Ok(response);
		}

		[HttpPut("{id:int}")]
		[Authorize(Roles = "Admin")]
		public async Task<IActionResult> Edit(int id, [FromBody] LoanTypeDto dto, CancellationToken cancellationToken)
		{
			ApiResponse<LoanTypeResponseDto> response = await _service.AddEditAsync(id, dto, cancellationToken);
			return Ok(response);
		}
	}
}
