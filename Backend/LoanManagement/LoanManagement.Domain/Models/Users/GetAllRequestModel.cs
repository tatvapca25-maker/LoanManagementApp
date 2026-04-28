namespace LoanManagement.Domain.Models.Users;

public class GetAllRequestModel : FilterBaseModel
{
	public string? SearchText { get; set; }

	public Enums.UserRole? Role { get; set; }

	public bool? IsActive { get; set; }

	public DateTime? FromDate { get; set; }

	public DateTime? ToDate { get; set; }
}
