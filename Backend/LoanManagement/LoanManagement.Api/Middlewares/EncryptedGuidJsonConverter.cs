using LoanManagement.Application.Interfaces;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace LoanManagement.Api.Middlewares
{
	public class EncryptedGuidJsonConverter : JsonConverter<Guid>
	{
		private readonly IEncryptionService _encryptionService;

		public EncryptedGuidJsonConverter(IEncryptionService encryptionService)
		{
			_encryptionService = encryptionService;
		}

		public override Guid Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
		{
			var value = reader.GetString();

			if (string.IsNullOrEmpty(value))
				return Guid.Empty;

			var decrypted = _encryptionService.Decrypt(value);

			if (!Guid.TryParse(decrypted, out var guid))
				throw new JsonException("Invalid encrypted GUID");

			return guid;
		}

		public override void Write(Utf8JsonWriter writer, Guid value, JsonSerializerOptions options)
		{
			if (value == Guid.Empty)
			{
				writer.WriteNullValue();
				return;
			}

			var encrypted = _encryptionService.Encrypt(value.ToString());
			writer.WriteStringValue(encrypted);
		}
	}

	public class EncryptedNullableGuidJsonConverter : JsonConverter<Guid?>
	{
		private readonly IEncryptionService _encryptionService;

		public EncryptedNullableGuidJsonConverter(IEncryptionService encryptionService)
		{
			_encryptionService = encryptionService;
		}

		public override Guid? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
		{
			var value = reader.GetString();

			if (string.IsNullOrEmpty(value))
				return null;

			var decrypted = _encryptionService.Decrypt(value);

			if (!Guid.TryParse(decrypted, out var guid))
				throw new JsonException("Invalid encrypted GUID");

			return guid;
		}

		public override void Write(Utf8JsonWriter writer, Guid? value, JsonSerializerOptions options)
		{
			if (!value.HasValue || value == Guid.Empty)
			{
				writer.WriteNullValue();
				return;
			}

			var encrypted = _encryptionService.Encrypt(value.Value.ToString());
			writer.WriteStringValue(encrypted);
		}
	}
}
