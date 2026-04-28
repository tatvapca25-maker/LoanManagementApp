using LoanManagement.Application.Common;
using LoanManagement.Application.Exceptions;
using LoanManagement.Application.Interfaces.Repositories;
using Microsoft.Extensions.Localization;
using System.Text.Json;

namespace LoanManagement.Api.Middlewares
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;

        public GlobalExceptionMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, IStringLocalizer localizer)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                await HandleExceptionAsync(context, ex, localizer);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception exception, IStringLocalizer localizer)
        {
            context.Response.ContentType = "application/json";

            IErrorLogRepository repo = context.RequestServices.GetRequiredService<IErrorLogRepository>();

            string additionalInfo = $@"
                Path: {context.Request.Path}
                Method: {context.Request.Method}
                Query: {context.Request.QueryString}";

            string? userClaim = context.User?.FindFirst("sub")?.Value;

            try
            {
                await repo.LogErrorAsync(new ErrorLogDto
                {
                    LogType = exception.GetType().Name,
                    LogMessage = exception.Message,
                    StackTrace = exception.StackTrace,
                    AdditionalInfo = additionalInfo,
                    CreatedBy = Guid.TryParse(userClaim, out Guid parsedUserId) ? parsedUserId : (Guid?)null
                });
            }
            catch
            {
                // Logic to handle if logging fails (optional)
            }

            ApiResponse<object> response = ApiResponse<object>.FailureResponse(exception.Message);

            switch (exception)
            {
                case NotFoundException e:
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
                    break;
                case ArgumentException ae:
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    // If multiple errors are concatenated with '||', split them
                    var errors = ae.Message?.Split(new[] { "||" }, StringSplitOptions.RemoveEmptyEntries)?.Select(s => s.Trim());
                    response = ApiResponse<object>.FailureResponse(localizer["Customer.ValidationFailed"], errors);
                    break;
                default:
                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    response.Message = localizer["Common.UnexpectedError"];
                    break;
            }

            string result = JsonSerializer.Serialize(response, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });
            await context.Response.WriteAsync(result);
        }
    }
}
