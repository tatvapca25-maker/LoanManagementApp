using Dapper;
using LoanManagement.Application.Interfaces.Persistence;
using System.Data;

namespace LoanManagement.Infrastructure.Persistence
{
    public class SqlDataAccess : ISqlDataAccess
    {
        private readonly IDbConnectionFactory _connectionFactory;

        public SqlDataAccess(IDbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<(TFirst?, IEnumerable<TSecond>)> QueryMultipleAsync<TFirst, TSecond>(
            string sql,
            object parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default)
        {
            using var connection = CreateOpenConnection();

            using var grid = await connection.QueryMultipleAsync(new CommandDefinition(
                sql,
                parameters,
                commandType: commandType,
                cancellationToken: cancellationToken
            ));

            TFirst? first = await grid.ReadFirstOrDefaultAsync<TFirst>();
            IEnumerable<TSecond> second = await grid.ReadAsync<TSecond>();

            return (first, second);
        }

        public async Task<(TFirst?, IEnumerable<TSecond>, IEnumerable<TThird>)> QueryMultipleAsync<TFirst, TSecond, TThird>(
            string sql,
            object parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default)
        {
            using var connection = CreateOpenConnection();

            using var grid = await connection.QueryMultipleAsync(new CommandDefinition(
                sql,
                parameters,
                commandType: commandType,
                cancellationToken: cancellationToken
            ));

            TFirst? first = await grid.ReadFirstOrDefaultAsync<TFirst>();
            IEnumerable<TSecond> second = await grid.ReadAsync<TSecond>();
            IEnumerable<TThird> third = await grid.ReadAsync<TThird>();

            return (first, second, third);
        }

        private IDbConnection CreateOpenConnection()
        {
            var connection = _connectionFactory.CreateConnection();

            if (connection.State != ConnectionState.Open)
                connection.Open();

            return connection;
        }

        public async Task<IEnumerable<T>> QueryAsync<T, U>(
            string sql,
            U parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default)
        {
            using var connection = CreateOpenConnection();

            return await connection.QueryAsync<T>(new CommandDefinition(
                sql,
                parameters,
                commandType: commandType,
                cancellationToken: cancellationToken
            ));
        }

        public async Task<T?> QuerySingleAsync<T, U>(
            string sql,
            U parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default)
        {
            using var connection = CreateOpenConnection();

            return await connection.QuerySingleOrDefaultAsync<T>(new CommandDefinition(
                        sql,
                        parameters,
                        commandType: commandType,
                        cancellationToken: cancellationToken
                    ));
        }

        public async Task<int> ExecuteAsync<T>(
            string sql,
            T parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default)
        {
            using var connection = CreateOpenConnection();

            return await connection.ExecuteAsync(new CommandDefinition(
                sql,
                parameters,
                commandType: commandType,
                cancellationToken: cancellationToken
            ));
        }

        public async Task<T> ExecuteAsync<T, U>(
            string sql,
            U parameters,
            CommandType commandType = CommandType.StoredProcedure,
            CancellationToken cancellationToken = default) where U : class
        {
            using var connection = CreateOpenConnection();

            var result = await connection.ExecuteAsync(new CommandDefinition(
                sql,
                parameters,
                commandType: commandType,
                cancellationToken: cancellationToken
            ));

            return (T)((object)result);
        }
    }
}
