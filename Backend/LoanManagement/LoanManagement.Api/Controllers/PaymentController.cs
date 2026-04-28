using LoanManagement.Api.Middlewares;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.DTOs.Payment;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;
        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpPost]
        public async Task<IActionResult> AddPayment([Required][FromBody] AddEditPaymentDto dto, CancellationToken cancellationToken)
        {
            ApiResponse<Guid> response = await _paymentService.AddEditPaymentAsync(null, dto, cancellationToken);
            
            return Ok(response);
        }

        [HttpPut("{id}")]//ID should be put in the body of the request as PaymentId in AddEditPaymentDto
		public async Task<IActionResult> EditPayment([EncryptedGuid] Guid id, [Required][FromBody] AddEditPaymentDto dto, CancellationToken cancellationToken)
        {
            ApiResponse<Guid> response = await _paymentService.AddEditPaymentAsync(id, dto, cancellationToken);
           
            return Ok(response);
        }

		[HttpGet("{loanid}")]
		public async Task<IActionResult> GetByLoanId([EncryptedGuid] Guid loanid, CancellationToken cancellationToken)
		{
			ApiResponse<List<LoanPaymentDto>> response = await _paymentService.GetByLoanId(loanid, cancellationToken);
			return Ok(response);
		}
	}
}
