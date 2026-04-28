using LoanManagement.Api.Middlewares;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Api.Controllers
{
	[ApiController]
	[Authorize]
	[Route("api/[controller]")]
	public class LoanController : ControllerBase
	{
		private readonly ILoanService _service;
		private readonly IWebHostEnvironment _environment;

		public LoanController(ILoanService service, IWebHostEnvironment environment)
		{
			_service = service;
			_environment = environment;
		}

		[HttpGet]
		public async Task<IActionResult> GetAll([FromQuery] LoanFilterDto filter)
		{
			ApiResponse<PagedList<LoanListDto>> response = await _service.GetAllLoansAsync(filter);
			return Ok(response);
		}

		[HttpGet("{id}")]
		public async Task<IActionResult> GetById([EncryptedGuid] Guid id, CancellationToken cancellationToken)
		{
			ApiResponse<LoanResponseDto> response = await _service.GetByIdAsync(id, cancellationToken);
			return Ok(response);
		}

		[HttpPost]
		public async Task<IActionResult> Add([Required][FromBody] LoanDto dto, CancellationToken cancellationToken)
		{
			ApiResponse<LoanAddResponseDto> response = await _service.AddEditAsync(null, dto, cancellationToken);
			return Ok(response);
		}

		[HttpPut("{id}")]
		public async Task<IActionResult> Edit([EncryptedGuid] Guid id, [Required][FromBody] LoanDto dto, CancellationToken cancellationToken)
		{
			ApiResponse<LoanAddResponseDto> response = await _service.AddEditAsync(id, dto, cancellationToken);
			return Ok(response);
		}

		[HttpGet("{loanId}/interestsummary")]
		public async Task<IActionResult> GetInterestSummaryById([EncryptedGuid] Guid loanId, CancellationToken cancellationToken)
		{
			ApiResponse<LoanInterestSummaryDto> response = await _service.GetInterestSummaryByIdAsync(loanId, cancellationToken);
			return Ok(response);
		}

		[HttpPost("upload")]
		[RequestSizeLimit(31457280)] // 30 MB
		public async Task<IActionResult> UploadDocuments([FromForm] List<IFormFile> files)
		{
			if (files == null || files.Count == 0)
				return Ok(ApiResponse<List<string>>.FailureResponse("No files provided."));

			if (files.Count > 5)
				return Ok(ApiResponse<List<string>>.FailureResponse("Maximum 5 documents are allowed per request."));

			var uploadFolder = Path.Combine(_environment.ContentRootPath, "documentuploads");
			if (!Directory.Exists(uploadFolder))
				Directory.CreateDirectory(uploadFolder);

			var savedPaths = new List<string>();

			foreach (var file in files)
			{
				if (file.Length == 0) continue;
				if (file.Length > 5242880) // 5 MB per file
					return Ok(ApiResponse<List<string>>.FailureResponse($"File '{file.FileName}' exceeds 5MB limit."));

				// Generate a unique filename to avoid collisions
				var ext = Path.GetExtension(file.FileName);
				var uniqueName = $"{Guid.NewGuid()}{ext}";
				var fullPath = Path.Combine(uploadFolder, uniqueName);

				using (var stream = new FileStream(fullPath, FileMode.Create))
				{
					await file.CopyToAsync(stream);
				}

				savedPaths.Add($"documentuploads/{uniqueName}");
			}

			return Ok(ApiResponse<List<string>>.SuccessResponse(savedPaths, "Files uploaded successfully."));
		}
	}
}
