using System.Security.Claims;
using LoanManagement.Application.DTOs;
using LoanManagement.Application.Interfaces.Services;
using Microsoft.AspNetCore.Http;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class CurrentUserProvider(IHttpContextAccessor contextAccessor) : ICurrentUserProvider
    {
        public CurrentUser GetCurrentUser()
        {
            var user = contextAccessor.HttpContext?.User;

            if (user == null || !user.Identity?.IsAuthenticated == true)
            {
                // This shouldn't happen if the endpoint is protected by [Authorize]
                throw new UnauthorizedAccessException("User is not authenticated.");
            }

            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier) ?? user.FindFirst("sub");
            var emailClaim = user.FindFirst(ClaimTypes.Email) ?? user.FindFirst("email");
            var roleClaim = user.FindFirst(ClaimTypes.Role) ?? user.FindFirst("http://schemas.microsoft.com/ws/2008/06/identity/claims/role");

            if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
            {
                throw new UnauthorizedAccessException("User ID claim is missing or invalid.");
            }

            return new CurrentUser(
                userId,
                emailClaim?.Value ?? string.Empty,
                roleClaim?.Value ?? string.Empty
            );
        }
    }
}
