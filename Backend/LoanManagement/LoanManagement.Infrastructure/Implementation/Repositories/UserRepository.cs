using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Persistence;
using System.Data;
using LoanManagement.Domain.Models.Users;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ISqlDataAccess _sqlDataAccess;

        public UserRepository(ISqlDataAccess sqlDataAccess)
        {
            _sqlDataAccess = sqlDataAccess;
        }

        public async Task<Guid> AddEditAsync(AddEditRequestModel parameters, CancellationToken cancellationToken = default)
        {
			var result = await _sqlDataAccess.QuerySingleAsync<dynamic, AddEditRequestModel>("[App].[User_AddEdit]", parameters, CommandType.StoredProcedure, cancellationToken);

			return result != null && result.UserId != null ? (Guid)result.UserId : Guid.Empty;

		}

		public async Task<bool> CheckEmailExistsAsync(string emailId, Guid? userId = null, CancellationToken cancellationToken = default)
        {
            object parameters = new { Email = emailId, UserId = userId };
            var result = await _sqlDataAccess.QuerySingleAsync<dynamic, object>("[App].[User_CheckEmailExists]", parameters, CommandType.StoredProcedure, cancellationToken);
            return result != null && result.IsExists == 1;
        }

		public async Task<IEnumerable<GetAllResponseModel>> GetAllAsync(GetAllRequestModel parameters, CancellationToken cancellationToken = default)
        {
            return await _sqlDataAccess.QueryAsync<GetAllResponseModel, GetAllRequestModel>("[App].[User_GetAll]", parameters, CommandType.StoredProcedure, cancellationToken);
        }

        public async Task<GetAllResponseModel?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            object parameters = new { Id = userId };

            return await _sqlDataAccess.QuerySingleAsync<GetAllResponseModel, object>("[App].[User_GetById]", parameters, CommandType.StoredProcedure, cancellationToken);
        }

        public async Task<bool> DeleteAsync(Guid userId, CancellationToken cancellationToken = default)
        {
            object parameters = new { Id = userId };
            var result = await _sqlDataAccess.ExecuteAsync("[App].[User_Deactivate]", parameters, CommandType.StoredProcedure, cancellationToken);
            return result > 0;
        }
    }
}

