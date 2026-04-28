namespace LoanManagement.Domain.Models
{
	public class FilterBaseModel
	{
		public DateTime? FromDate { get; set; }

		public DateTime? ToDate { get; set; }

		public int? StartRowIndex { get; set; }

		public int? EndRowIndex { get; set; }

		public string? SortExpression { get; set; }

		public string? SortDirection { get; set; }
	}
}
