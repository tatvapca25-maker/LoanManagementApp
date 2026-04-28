using System.Data;

namespace LoanManagement.Application.Interfaces.Persistence
{
	public interface ISqlDataAccess
	{
		Task<IEnumerable<T>> QueryAsync<T, U>(string sql, U parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default);
		Task<T?> QuerySingleAsync<T, U>(string sql, U parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default);
		Task<int> ExecuteAsync<T>(string sql, T parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default);
		Task<T> ExecuteAsync<T, U>(string sql, U parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default) where U : class;

		Task<(TFirst?, IEnumerable<TSecond>)> QueryMultipleAsync<TFirst, TSecond>(string sql, object parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default);
		Task<(TFirst?, IEnumerable<TSecond>, IEnumerable<TThird>)> QueryMultipleAsync<TFirst, TSecond, TThird>(string sql, object parameters, CommandType commandType = CommandType.Text, CancellationToken cancellationToken = default);
	}
}
