using System.Data;

namespace LoanManagement.Application.Interfaces.Persistence
{
	public interface  IDbConnectionFactory
	{
		IDbConnection CreateConnection();
	}
}
