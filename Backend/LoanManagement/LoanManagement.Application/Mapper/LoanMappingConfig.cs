using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.Utilities;
using LoanManagement.Domain.Models.Loans;
using Mapster;

namespace LoanManagement.Application.Mapper
{
	public static class LoanMappingConfig
	{
		public static void RegisterLoanMappings(this TypeAdapterConfig config)
		{
			// LoanGetByIdModel to LoanResponseDto
			config.NewConfig<LoanGetByIdModel, LoanResponseDto>()
				.Map(dest => dest.Status, src => src.Status != null ? src.Status.ToString() : string.Empty)
				.Map(dest => dest.CustomerName, src => src.FullName)
				.Map(dest => dest.LoanTypeName, src => src.LoanTypeName)
				.Map(dest => dest.CreatedDate, src => src.CreatedAt)
				.Map(dest => dest.Description, src => src.Description ?? string.Empty);

			// LoanDto to Loan (Domain model for Add/Edit)
			config.NewConfig<LoanDto, Loan>()
				.Map(dest => dest.Collaterals, src => new List<Collateral>
				{
					new Collateral
					{
						CollateralId = Guid.Empty,
						Description = src.Description,
						Media = src.Media != null ? src.Media.Adapt<List<CollateralMedia>>() : new List<CollateralMedia>()
					}
				});

			config.NewConfig<LoanGetAllModel, LoanListDto>()
				.Map(dest => dest.CustomerName, src => src.FullName)
				.Map(dest => dest.Status, src => src.Status != null ? src.Status.ToString() : string.Empty);

            config.NewConfig<LoanResponseModel, LoanAddResponseDto>();

			config.NewConfig<LoanInterestSummary, LoanInterestSummaryDto>()
				.Map(dest => dest.CustomerName, src => src.FullName)
				.Map(dest => dest.InterestAmount, src => Calculations.InterestAmountToBePaid(src.PrincipalAmount, src.InterestRate, src.StartDate));
		}
	}
}
