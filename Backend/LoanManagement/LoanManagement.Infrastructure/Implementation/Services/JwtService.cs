using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class JwtService : IJwtService
    {
        private readonly JwtOptions _options;

        public JwtService(IOptions<JwtOptions> options)
        {
            if (options?.Value == null)
            {
                throw new ArgumentNullException(nameof(options), "JwtOptions must be configured and provided via IOptions<JwtOptions>.");
            }

            _options = options.Value;
        }

        public string GenerateToken(Guid userId,string? email,string role,
                                    IDictionary<string, string?>? additionalClaims = null)
        {
            var secret = _options.Secret ?? throw new InvalidOperationException("Jwt:Secret not configured");
            var issuer = _options.Issuer ?? "loanmanagement";
            var audience = _options.Audience ?? "loanmanagement_audience";

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
    {
        new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()), // Works for UserId / CustomerId
        new Claim(ClaimTypes.Role, role)
    };

            // Add email only if available (Admin/Operator)
            if (!string.IsNullOrWhiteSpace(email))
            {
                claims.Add(new Claim(JwtRegisteredClaimNames.Email, email));
            }

            // Add extra claims (e.g., mobile for customer)
            if (additionalClaims != null)
            {
                foreach (var kvp in additionalClaims)
                {
                    if (!string.IsNullOrWhiteSpace(kvp.Key) && kvp.Value != null)
                    {
                        claims.Add(new Claim(kvp.Key, kvp.Value));
                    }
                }
            }

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
