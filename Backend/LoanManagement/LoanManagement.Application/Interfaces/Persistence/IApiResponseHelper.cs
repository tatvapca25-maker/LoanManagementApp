using LoanManagement.Application.Common;

namespace LoanManagement.Application.Interfaces.Persistence
{
	public interface IApiResponseHelper
	{
		ApiResponse<T> Failure<T>(string key, IEnumerable<string>? errors = null);
		ApiResponse<T> Success<T>(T data, string? key = null);
		ApiResponse<T> FromValidation<T>(IEnumerable<string>? errors, Func<T> successFactory);
	}
}
