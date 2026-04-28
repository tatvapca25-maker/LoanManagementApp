using LoanManagement.Application.DTOs.LoanType;
using LoanManagement.Domain.Models;

namespace LoanManagement.Application.Mapper
{
    public static class LoanTypeMapper
    {
        public static LoanTypeResponseDto MapToDto(LoanType model)
        {
            return new LoanTypeResponseDto
            {
                LoanTypeId = model.LoanTypeId,
                Name = model.Name,
                Description = model.Description
            };
        }
    }
}
