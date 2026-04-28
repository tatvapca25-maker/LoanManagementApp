namespace LoanManagement.Application.Interfaces.Services
{
    public interface IJwtService
    {
        string GenerateToken(Guid userId, string? email, string role, IDictionary<string, string?>? additionalClaims = null);
    }
}
