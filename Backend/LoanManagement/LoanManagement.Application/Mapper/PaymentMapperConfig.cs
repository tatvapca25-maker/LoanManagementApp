using LoanManagement.Application.DTOs.Payment;
using LoanManagement.Domain.Models.Payments;
using Mapster;

namespace LoanManagement.Application.Mapper
{
    public static class PaymentMapperConfig
    {
        public static void RegisterPaymentMappings(this TypeAdapterConfig config)
        {
            TypeAdapterConfig<AddEditPaymentDto, Payment>.NewConfig()
                .Map(dest => dest.LoanId, src => src.LoanId)
                .Map(dest => dest.InterestPaid, src => src.InterestPaid)
                .Map(dest => dest.PaymentAmount, src => src.PaymentAmount)
                .Map(dest => dest.PaymentDate, src => src.PaymentDate)
                .Map(dest => dest.PaymentMode, src => src.PaymentMode)
                .Map(dest => dest.ReferenceNo, src => src.ReferenceNo)
                .Map(dest => dest.LoanStartDate, src => src.LoanStartDate);
        }
    }
}