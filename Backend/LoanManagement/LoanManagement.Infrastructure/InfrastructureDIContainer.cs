using LoanManagement.Application.Interfaces;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Infrastructure.Implementation;
using LoanManagement.Infrastructure.Implementation.Repositories;
using LoanManagement.Infrastructure.Repositories;
using LoanManagement.Infrastructure.Implementation.Services;
using LoanManagement.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace LoanManagement.Infrastructure
{
	public static class InfrastructureDIContainer
	{
		public static IServiceCollection AddInfrastructureDIContainer(this IServiceCollection services)
		{
			#region Repositories
			services.AddScoped<IAuthRepository, AuthRepository>();
			services.AddScoped<IUserRepository, UserRepository>();
			services.AddScoped<IErrorLogRepository, ErrorLogRepository>();
            services.AddScoped<ICustomerRepository, CustomerRepository>();
            services.AddScoped<ILoanRepository, LoanRepository>();           
            services.AddScoped<ILoanTypeRepository, LoanTypeRepository>();
            services.AddScoped<IPaymentRepository, PaymentRepository>();
            services.AddScoped<IReportRepository, ReportRepository>();
            services.AddScoped<IDashboardRepository, DashboardRepository>();
            services.AddScoped<ITranslationRepository, TranslationRepository>();
			#endregion

			#region Services
			services.AddHttpContextAccessor();
            services.AddScoped<ICurrentUserProvider, CurrentUserProvider>();
            services.AddScoped<IAuthService, AuthService>();
			services.AddScoped<IJwtService, JwtService>();
			services.AddScoped<IUserService, UserService>();
			services.AddScoped<ICustomerService, CustomerService>();
            services.AddScoped<ILoanTypeService, LoanTypeService>();
            services.AddScoped<ILoanService, LoanService>();
			services.AddScoped<IPaymentService, PaymentService>();
			services.AddScoped<IDashboardService, DashboardService>();
            services.AddScoped<IReportService, ReportService>();
            services.AddScoped<IEncryptionService, EncryptionService>();
			services.AddScoped<ITranslationService, TranslationService>();
			#endregion

			services.AddSingleton<IDbConnectionFactory, DbConnectionFactory>();
			services.AddScoped<ISqlDataAccess, SqlDataAccess>();
			services.AddScoped<IApiResponseHelper, ApiResponseHelper>();

			return services;
		}
	}
}
