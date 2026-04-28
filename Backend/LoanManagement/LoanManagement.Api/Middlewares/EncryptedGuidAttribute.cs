using Microsoft.AspNetCore.Mvc;
using System;

namespace LoanManagement.Api.Middlewares
{
    [AttributeUsage(AttributeTargets.Parameter | AttributeTargets.Property)]
    public class EncryptedGuidAttribute : ModelBinderAttribute
    {
        public EncryptedGuidAttribute() : base(typeof(EncryptedGuidModelBinder))
        {
        }
    }
}
