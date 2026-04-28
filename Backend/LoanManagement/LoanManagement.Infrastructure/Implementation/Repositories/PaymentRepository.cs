using Dapper;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Domain.Models.Loans;
using LoanManagement.Domain.Models.Payments;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class PaymentRepository : IPaymentRepository
    {
        private readonly ISqlDataAccess _db;

        public PaymentRepository(ISqlDataAccess db)
        {
            _db = db;
        }

        public async Task<Guid?> AddEditPaymentAsync(Payment payment, CancellationToken cancellationToken = default)
        {
            const string proc = "Fin.Payment_AddEdit";
            var parameters = new DynamicParameters();
            parameters.Add("@PaymentId", payment.PaymentId == Guid.Empty ? null : payment.PaymentId, DbType.Guid);
            parameters.Add("@LoanId", payment.LoanId, DbType.Guid);
            parameters.Add("@InterestPaid", payment.InterestPaid, DbType.Decimal);
            parameters.Add("@PaymentAmount", payment.PaymentAmount, DbType.Decimal);
            parameters.Add("@PaymentDate", payment.PaymentDate, DbType.DateTime);
            parameters.Add("@PaymentMode", payment.PaymentMode, DbType.String);
            parameters.Add("@ReferenceNo", payment.ReferenceNo, DbType.String);
            parameters.Add("@LoanStartDate", payment.LoanStartDate, DbType.DateTime);
            parameters.Add("@LoginId", payment.LoginId, DbType.Guid);

			var result = await _db.QuerySingleAsync<dynamic, DynamicParameters>(proc, parameters, CommandType.StoredProcedure, cancellationToken);
           
            return result != null ? result.PaymentId : null;

		}

        public async Task<IEnumerable<LoanPaymentModel>> GetByLoanIdAsync(Guid loginId, Guid loanId, CancellationToken cancellationToken = default) 
        {
			var parameters = new
			{
				LoanId = loanId,
				LoginId = loginId
			};

			IEnumerable<LoanPaymentModel> result = await _db.QueryAsync<LoanPaymentModel, dynamic>("Fin.Payment_GetByLoanId", parameters, CommandType.StoredProcedure);
			return result;
		}
	}
}
