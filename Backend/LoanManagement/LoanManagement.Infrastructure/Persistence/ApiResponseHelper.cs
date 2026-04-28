using LoanManagement.Application.Common;
using LoanManagement.Application.Common.Constants;
using LoanManagement.Application.Interfaces.Persistence;
using Microsoft.Extensions.Localization;

namespace LoanManagement.Infrastructure.Persistence
{
	public class ApiResponseHelper : IApiResponseHelper
	{
		private readonly IStringLocalizer _localizer;

		public ApiResponseHelper(IStringLocalizer localizer)
		{
			_localizer = localizer;
		}

		public ApiResponse<T> Failure<T>(string key, IEnumerable<string>? errors = null)
		{
			var message = _localizer[key];
			return ApiResponse<T>.FailureResponse(message, errors);
		}

		public ApiResponse<T> Success<T>(T data, string? key = null)
		{
			var message = key != null ? _localizer[key] : _localizer[Constant.Common.SuccessMsg];
			return ApiResponse<T>.SuccessResponse(data, message);
		}

		public ApiResponse<T> FromValidation<T>(IEnumerable<string>? errors, Func<T> successFactory)
		{
			if (errors != null && errors.Any())
				return Failure<T>(Constant.Common.ValidationFailed, errors);

			return Success(successFactory(), Constant.Common.SuccessMsg);
		}
	}
}
