namespace LoanManagement.Application.Common
{
    public class BasePagedRequest
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SortExpression { get; set; }
        public string? SortDirection { get; set; }

        public int StartRowIndex => (PageNumber - 1) * PageSize + 1;
        public int EndRowIndex => PageNumber * PageSize;
    }
}
