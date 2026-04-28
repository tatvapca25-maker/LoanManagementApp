namespace LoanManagement.Application.DTOs.LoanType
{
    public class LoanTypeResponseDto
    {
        public int LoanTypeId { get; set; }
        public required string Name { get; set; }
        public string? Description { get; set; }
    }
}
