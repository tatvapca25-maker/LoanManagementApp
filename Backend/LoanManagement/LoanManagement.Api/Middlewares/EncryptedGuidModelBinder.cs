using LoanManagement.Application.Interfaces;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace LoanManagement.Api.Middlewares
{
	public class EncryptedGuidModelBinder : IModelBinder
	{
		public async Task BindModelAsync(ModelBindingContext bindingContext)
		{
			var valueProviderResult = bindingContext.ValueProvider.GetValue(bindingContext.ModelName);
            if (valueProviderResult == ValueProviderResult.None && !string.IsNullOrEmpty(bindingContext.FieldName))
            {
                valueProviderResult = bindingContext.ValueProvider.GetValue(bindingContext.FieldName);
            }

			if (valueProviderResult == ValueProviderResult.None)
				return;

			var value = valueProviderResult.FirstValue;

			if (string.IsNullOrEmpty(value))
				return;

			var encryptionService = bindingContext.HttpContext.RequestServices
				.GetRequiredService<IEncryptionService>();

			try
			{
				var decrypted = encryptionService.Decrypt(value);

				if (!Guid.TryParse(decrypted, out var guid))
				{
					bindingContext.ModelState.AddModelError(bindingContext.ModelName, "Invalid encrypted ID");
					return;
				}

				bindingContext.Result = ModelBindingResult.Success(guid);
			}
			catch
			{
				bindingContext.ModelState.AddModelError(bindingContext.ModelName, "Invalid encrypted ID");
			}

			await Task.CompletedTask;
		}
	}
}
