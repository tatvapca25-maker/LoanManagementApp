namespace LoanManagement.Infrastructure.Implementation.Helpers
{
    public static class PasswordHelper
    {
        // Use bcrypt for password hashing. This produces a salted, adaptive hash.
        // The returned string includes the salt and algorithm metadata and can be stored directly.
        public static string HashPassword(string password)
        {
            if (password == null) return string.Empty;
           
            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        public static bool VerifyPassword(string password, string storedHash)
        {
            if (string.IsNullOrEmpty(storedHash) || password == null)
                return false;

            try
            {
                return BCrypt.Net.BCrypt.Verify(password, storedHash);
            }
            catch
            {
                // If storedHash is malformed or uses an unsupported format, treat as verification failure.
                return false;
            }
        }
    }
}
