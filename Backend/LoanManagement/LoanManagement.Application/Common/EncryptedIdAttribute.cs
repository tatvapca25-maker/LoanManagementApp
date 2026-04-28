using System;

namespace LoanManagement.Application.Common
{
    [AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
    public class EncryptedIdAttribute : Attribute
    {
    }
}
