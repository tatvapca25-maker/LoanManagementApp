using System.ComponentModel.DataAnnotations;

namespace LoanManagement.Application
{
    public class JwtOptions
    {
        [Required]
        public required string Secret { get; set; }

        public string Issuer { get; set; } = "loanmanagement";

        public string Audience { get; set; } = "loanmanagement_audience";
    }
}
