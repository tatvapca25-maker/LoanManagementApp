using LoanManagement.Application.DTOs;

namespace LoanManagement.Application.Interfaces.Services
{
    public interface ICurrentUserProvider
    {
        CurrentUser GetCurrentUser();
    }
}
