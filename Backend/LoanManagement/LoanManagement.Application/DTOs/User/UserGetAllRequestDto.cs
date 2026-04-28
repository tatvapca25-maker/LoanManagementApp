using LoanManagement.Application.Common;

namespace LoanManagement.Application.DTOs.User
{
    public class UserGetAllRequestDto : BasePagedRequest
    {
        public string? SearchText { get; set; }
        //public string? EmailId { get; set; }
        //public string? FirstName { get; set; }
        //public string? LastName { get; set; }
        public short? Role { get; set; }
        public bool? IsActive { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}
