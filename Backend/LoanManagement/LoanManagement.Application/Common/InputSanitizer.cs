using System.Reflection;

namespace LoanManagement.Application.Common
{
    public static class InputSanitizer
    {
        public static void TrimAllStrings<T>(T obj) where T : class
        {
            if (obj == null) return;

            var props = typeof(T).GetProperties(BindingFlags.Instance | BindingFlags.Public)
                .Where(p => p.CanRead && p.CanWrite && p.PropertyType == typeof(string));

            foreach (var prop in props)
            {
                var val = (string?)prop.GetValue(obj);
                if (val != null)
                {
                    var trimmed = val.Trim();
                    if (!ReferenceEquals(trimmed, val))
                        prop.SetValue(obj, trimmed);
                }
            }
        }
    }
}
