using System;

namespace LoanManagement.Domain.Models
{
    public class AppTranslation
    {
        public Guid TranslationId { get; set; }
        public required string Key { get; set; }
        public required string Value { get; set; }
        public required string Language { get; set; }
        public string? Module { get; set; }
    }
}
