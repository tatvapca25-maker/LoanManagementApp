using LoanManagement.Application.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace LoanManagement.Api.Middlewares
{
    public class EncryptedGuidJsonConverterFactory : JsonConverterFactory
    {
        private readonly IServiceProvider _serviceProvider;

        public EncryptedGuidJsonConverterFactory(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        public override bool CanConvert(Type typeToConvert)
        {
            var type = Nullable.GetUnderlyingType(typeToConvert) ?? typeToConvert;
            return type == typeof(Guid);
        }

        public override JsonConverter CreateConverter(Type typeToConvert, JsonSerializerOptions options)
        {
            var encryptionService = _serviceProvider.GetRequiredService<IEncryptionService>();
            
            // For Nullable<Guid>, we still use the Guid converter if possible, 
            // but System.Text.Json expects a converter for the exact type.
            // We can use a generic version or just handle both.
            
            if (Nullable.GetUnderlyingType(typeToConvert) != null)
            {
                // It's a Guid?
                return new EncryptedNullableGuidJsonConverter(encryptionService);
            }

            return new EncryptedGuidJsonConverter(encryptionService);
        }
    }
}
