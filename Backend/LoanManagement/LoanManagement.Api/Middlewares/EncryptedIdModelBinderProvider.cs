using LoanManagement.Application.Common;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using System;
using System.Reflection;

namespace LoanManagement.Api.Middlewares
{
    //
    public class EncryptedIdModelBinderProvider : IModelBinderProvider
    {
        public IModelBinder? GetBinder(ModelBinderProviderContext context)
        {
            if (context == null) throw new ArgumentNullException(nameof(context));

            if (context.Metadata.ModelType == typeof(Guid) || context.Metadata.ModelType == typeof(Guid?))
            {
                // Check if the property/parameter has EncryptedIdAttribute or EncryptedGuidAttribute
                var hasEncryptedIdAttribute = false;

                if (context.Metadata.ContainerType != null && !string.IsNullOrEmpty(context.Metadata.PropertyName))
                {
                    var property = context.Metadata.ContainerType.GetProperty(context.Metadata.PropertyName);
                    if (property != null && (property.GetCustomAttribute<EncryptedIdAttribute>() != null || 
                                           property.GetCustomAttribute<EncryptedGuidAttribute>() != null))
                    {
                        hasEncryptedIdAttribute = true;
                    }
                }
                
                // Also check for parameters (for direct action parameters)
                // Though those are usually handled by [EncryptedGuid] directly on the parameter.

                if (hasEncryptedIdAttribute)
                {
                    return new EncryptedGuidModelBinder();
                }
            }

            return null;
        }
    }
}
