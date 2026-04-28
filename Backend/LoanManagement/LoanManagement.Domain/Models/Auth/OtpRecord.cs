using System;

namespace LoanManagement.Domain.Models.Auth
{
    public class OtpRecord
    {
        public Guid Id { get; set; }
        public string MobileNumber { get; set; } = string.Empty;
        public string? Otp { get; set; }
        public DateTime? OtpExpiry { get; set; }
        public DateTime? LastOtpSentAt { get; set; }
        public int OtpAttemptCount { get; set; }
        public bool IsUsed { get; set; }
    }
}
