using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.User;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Domain.Models.Users;
using LoanManagement.Infrastructure.Implementation.Helpers;
using Mapster;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Common.Constants;

namespace LoanManagement.Infrastructure.Implementation.Services
{
    public class UserService(IUserRepository _userRepository,
						     ICurrentUserProvider _currentUserProvider,
						     IApiResponseHelper _response) : IUserService
    {
        public async Task<ApiResponse<Guid>> AddEditAsync(UserAddEditDto request, CancellationToken cancellationToken = default)
        {
            var errors = new List<string>();
            if (string.IsNullOrWhiteSpace(request.EmailId))
                errors.Add(Constant.User.EmailIdRequired);
            if (string.IsNullOrWhiteSpace(request.FirstName))
                errors.Add(Constant.User.FirstNameRequired);
            if (request.UserId == null && string.IsNullOrWhiteSpace(request.Password))
                errors.Add(Constant.User.PasswordRequired);

            var validation = _response.FromValidation(errors, () => Guid.Empty);
			if (!validation.Success)
                return validation;

            bool emailExists = await _userRepository.CheckEmailExistsAsync(request.EmailId, request.UserId, cancellationToken);
            if (emailExists)
                return _response.Failure<Guid>(Constant.User.EmailAlreadyExists);

            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                string hashedPassword = PasswordHelper.HashPassword(request.Password);
                request.Password = hashedPassword; 
            }

            AddEditRequestModel user = request.Adapt<AddEditRequestModel>();
            user.LoginId = _currentUserProvider.GetCurrentUser().UserId;

			Guid userId = await _userRepository.AddEditAsync(user, cancellationToken);

            return userId != Guid.Empty 
                ? _response.Success(userId)
                : _response.Failure<Guid>(Constant.Common.UnexpectedError);
        }

        public async Task<ApiResponse<PagedList<UserResponseDto>>> GetAllAsync(UserGetAllRequestDto request, CancellationToken cancellationToken = default)
        {
			GetAllRequestModel parameters = request.Adapt<GetAllRequestModel>();
            
			IEnumerable<GetAllResponseModel> users = await _userRepository.GetAllAsync(parameters, cancellationToken);
            List<GetAllResponseModel> userList = users.ToList();

            PagedList<UserResponseDto> pagedResponse = new PagedList<UserResponseDto>
            {
                Items = userList.Adapt<List<UserResponseDto>>(),
                Page = request.PageNumber,
                PageSize = request.PageSize,
                TotalCount = userList.FirstOrDefault()?.TotalRecords ?? 0
            };

            return _response.Success(pagedResponse);
        }

        public async Task<ApiResponse<UserResponseDto?>> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            GetAllResponseModel? user = await _userRepository.GetByIdAsync(userId, cancellationToken);

            if (user == null)
                return _response.Failure<UserResponseDto?>(Constant.Common.UnexpectedError);

            UserResponseDto userResponse = user.Adapt<UserResponseDto>();
            return _response.Success(userResponse ?? null);
        }

        public async Task<ApiResponse<bool>> DeleteAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            bool success = await _userRepository.DeleteAsync(userId, cancellationToken);
            return _response.Success(success);
        }
    }
}


