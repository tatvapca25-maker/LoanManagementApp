using LoanManagement.Application.DTOs.LoanType;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Common.Constants;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Application.Mapper;
using LoanManagement.Domain.Models;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Common;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class LoanTypeService(ILoanTypeRepository _repo, 
                                ICurrentUserProvider _currentUserProvider, 
                                IApiResponseHelper _response) : ILoanTypeService
    {

        public async Task<ApiResponse<PagedList<LoanTypeResponseDto>>> GetAllAsync(LoanTypeFilterDto filter, CancellationToken cancellationToken = default)
        {
            IEnumerable<LoanType> itemsEnumerable = await _repo.GetAllAsync(filter, cancellationToken);
            List<LoanType> itemsList = itemsEnumerable.ToList();

            List<LoanTypeResponseDto> items = itemsList.Select(LoanTypeMapper.MapToDto).ToList();

            PagedList<LoanTypeResponseDto> response = new PagedList<LoanTypeResponseDto>
            {
                Items = items,
                Page = 1,
                PageSize = filter.PageSize,
                TotalCount = itemsList.Count
            };

            return _response.Success(response);
        }

        public async Task<ApiResponse<LoanTypeResponseDto>> GetByIdAsync(int loanTypeId, CancellationToken cancellationToken = default)
        {
            if (loanTypeId <= 0)
                return _response.Failure<LoanTypeResponseDto>(Constant.Common.UnexpectedError);

            LoanType? model = await _repo.GetByIdAsync(loanTypeId, cancellationToken);
            if (model == null)
                return _response.Failure<LoanTypeResponseDto>(Constant.Common.UnexpectedError);

            return _response.Success(LoanTypeMapper.MapToDto(model));
        }

        public async Task<ApiResponse<LoanTypeResponseDto>> AddEditAsync(int? loanTypeId, LoanTypeDto dto, CancellationToken cancellationToken = default)
        {
            if (dto == null)
                return _response.Failure<LoanTypeResponseDto>(Constant.Common.UnexpectedError);

            dto.Name = dto.Name?.Trim();
            dto.Description = dto.Description?.Trim();

            if (string.IsNullOrWhiteSpace(dto.Name))
                return _response.Failure<LoanTypeResponseDto>("Name is required");

            Guid loginId = _currentUserProvider.GetCurrentUser().UserId;
            int id = await _repo.AddEditAsync(loanTypeId, dto, loginId, cancellationToken);

            LoanType? model = await _repo.GetByIdAsync(id, cancellationToken);
            return _response.Success(LoanTypeMapper.MapToDto(model!));
        }
    }
}
