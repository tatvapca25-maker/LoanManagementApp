using LoanManagement.Application.Interfaces;
using Microsoft.AspNetCore.DataProtection;

namespace LoanManagement.Infrastructure.Implementation
{
    public class EncryptionService : IEncryptionService
    {
		private readonly IDataProtector _protector;

		public EncryptionService(IDataProtectionProvider provider)
		{
			_protector = provider.CreateProtector("LoanManagement.Encryption");
		}

		public string Encrypt(string plainText)
		{
			return _protector.Protect(plainText);
		}

		public string Decrypt(string cipherText)
		{
			return _protector.Unprotect(cipherText);
		}
	}
}
