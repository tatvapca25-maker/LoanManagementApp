using LoanManagement.Application.DTOs.User;
using LoanManagement.Domain.Models.Users;
using Mapster;

namespace LoanManagement.Application.Mapper
{
    public static class UserMappingConfig
    {
        public static void RegisterUserMappings(this TypeAdapterConfig config)
        {
            // DTO to Repository Request Model (AddEdit)
            config.NewConfig<UserAddEditDto, AddEditRequestModel>()
                .Map(dest => dest.UserId, src => src.UserId)
                .Map(dest => dest.EmailId, src => src.EmailId)
                .Map(dest => dest.FirstName, src => src.FirstName)
                .Map(dest => dest.LastName, src => src.LastName ?? string.Empty)
                .Map(dest => dest.PasswordHash, src => src.Password)
                .Map(dest => dest.Role, src => (Domain.Enums.UserRole)src.Role)
                .Map(dest => dest.IsActive, src => true)
                .Map(dest => dest.LanguageCode, src => src.LanguageCode)
                .Map(dest => dest.LoginId, src => Guid.Empty);

            // Repository Response Model to DTO
            config.NewConfig<GetAllResponseModel, UserResponseDto>()
                .Map(dest => dest.UserId, src => src.UserId)
                .Map(dest => dest.EmailId, src => src.EmailId)
                .Map(dest => dest.FirstName, src => src.FirstName)
                .Map(dest => dest.LastName, src => src.LastName)
                .Map(dest => dest.Role, src => src.Role)
                .Map(dest => dest.IsActive, src => src.IsActive);

            // DTO to Repository GetAll Request Model
            config.NewConfig<UserGetAllRequestDto, GetAllRequestModel>()
                .Map(dest => dest.SearchText, src => string.IsNullOrWhiteSpace(src.SearchText) ? null : src.SearchText)
                .Map(dest => dest.Role, src => src.Role == null ? null : (Domain.Enums.UserRole?)src.Role)
                .Map(dest => dest.IsActive, src => src.IsActive)
                .Map(dest => dest.FromDate, src => src.FromDate)
				.Map(dest => dest.ToDate, src => src.ToDate)
                .Map(dest => dest.SortDirection, src => string.IsNullOrWhiteSpace(src.SortDirection) ? null : src.SortDirection)
                .Map(dest => dest.StartRowIndex, src => src.StartRowIndex)
                .Map(dest => dest.EndRowIndex, src => src.EndRowIndex);
        }
    }
}
