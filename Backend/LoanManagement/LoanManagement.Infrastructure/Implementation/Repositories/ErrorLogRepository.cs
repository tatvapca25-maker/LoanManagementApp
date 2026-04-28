using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Persistence;
using System.Data;
using LoanManagement.Application.Common;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class ErrorLogRepository : IErrorLogRepository
    {
        private readonly ISqlDataAccess _sqlDataAccess;

        public ErrorLogRepository(ISqlDataAccess sqlDataAccess)
        {
            _sqlDataAccess = sqlDataAccess;
        }

        public async Task LogErrorAsync(ErrorLogDto errorLog, CancellationToken cancellationToken = default)
        {
            var parameters = new
            {
                LogType = errorLog.LogType,
                LogMessage = errorLog.LogMessage,
                StackTrace = errorLog.StackTrace,
                AdditionalInfo = errorLog.AdditionalInfo,
                CreatedBy = errorLog.CreatedBy
            };

            await _sqlDataAccess.ExecuteAsync("[App].[ErrorLogAdd]", parameters, CommandType.StoredProcedure, cancellationToken);
        }
    }
}
