namespace LoanManagement.Application.DTOs.Auth
{
    public class VerifyOtpRequest
    {
        public required string MobileNumber { get; set; }
        public required string OtpCode { get; set; }
    }
}
