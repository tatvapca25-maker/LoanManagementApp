using LoanManagement.Api.Middlewares;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.User;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LoanManagement.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class UserController : Controller
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost]
		public async Task<IActionResult> AddEdit(UserAddEditDto request, CancellationToken cancellationToken)
        {
            ApiResponse<Guid> response = await _userService.AddEditAsync(request, cancellationToken);
            return Ok(response);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] UserGetAllRequestDto request, CancellationToken cancellationToken)
        {
            ApiResponse<PagedList<UserResponseDto>> response = await _userService.GetAllAsync(request, cancellationToken);

            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById([EncryptedGuid] Guid id, CancellationToken cancellationToken)
        {
            ApiResponse<UserResponseDto?> response = await _userService.GetByIdAsync(id, cancellationToken);

            return Ok(response);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete([EncryptedGuid] Guid id, CancellationToken cancellationToken)
        {
            ApiResponse<bool> response = await _userService.DeleteAsync(id, cancellationToken);

            return Ok(response);
        }
    }
}

