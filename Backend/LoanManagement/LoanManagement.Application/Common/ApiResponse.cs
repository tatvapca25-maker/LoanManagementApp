
namespace LoanManagement.Application.Common
{
    public class ApiResponse<T> 
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public T? Data { get; set; }
        public IEnumerable<string>? Errors { get; set; }

        public static ApiResponse<T> SuccessResponse(T data, string message = "Success")
        {
            return new ApiResponse<T> { Success = true, Message = message, Data = data };
        }

        public static ApiResponse<T> FailureResponse(string message, IEnumerable<string>? errors = null)
        {
            return new ApiResponse<T> { Success = false, Message = message, Errors = errors };
        }

        // Create a response based on validation errors. If errors are present returns FailureResponse;
        // otherwise invokes successFactory to create the success data and returns SuccessResponse.
        public static ApiResponse<T> FromValidation(IEnumerable<string>? errors, Func<T> successFactory, string failureMessage = "Validation failed", string successMessage = "Success")
        {
            if (errors != null && errors.Any())
                return FailureResponse(failureMessage, errors);

            var data = successFactory();
            return SuccessResponse(data, successMessage);
        }
    }
}
