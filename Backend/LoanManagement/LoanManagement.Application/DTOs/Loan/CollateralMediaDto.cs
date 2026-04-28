namespace LoanManagement.Application.DTOs.Loan
{
    public class CollateralMediaDto
    {
        public Guid CollateralMediaId { get; set; }
        public Guid CollateralId { get; set; }
        public string FilePath { get; set; } = string.Empty;
        public string OriginalName { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
    }
}
