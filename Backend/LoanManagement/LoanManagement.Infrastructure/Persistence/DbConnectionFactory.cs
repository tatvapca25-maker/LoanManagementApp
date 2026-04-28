using System.Data;
using LoanManagement.Application.Interfaces.Persistence;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace LoanManagement.Infrastructure.Persistence
{
	public class DbConnectionFactory : IDbConnectionFactory
	{
		private readonly string _connectionString;

		public DbConnectionFactory(IConfiguration configuration)
		{
			_connectionString = configuration.GetConnectionString("DefaultConnection")
				?? throw new System.ArgumentNullException("DefaultConnection config not found.");
		}

		public IDbConnection CreateConnection()
		{
			return new SqlConnection(_connectionString);
		}
	}
}
