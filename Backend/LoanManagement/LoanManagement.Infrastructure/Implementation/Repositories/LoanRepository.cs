using Dapper;
using LoanManagement.Application.Common;
using LoanManagement.Application.DTOs.Loan;
using LoanManagement.Application.Interfaces.Persistence;
using LoanManagement.Application.Interfaces.Repositories;
using LoanManagement.Application.Interfaces.Services;
using LoanManagement.Domain.Models.Loans;
using LoanManagement.Infrastructure.Implementation.Services;
using System.Data;

namespace LoanManagement.Infrastructure.Implementation.Repositories
{
    public class LoanRepository : ILoanRepository
    {
        private readonly ISqlDataAccess _db;
        private readonly ICurrentUserProvider _currentUserProvider;

        public LoanRepository(ISqlDataAccess db,
                              ICurrentUserProvider currentUserProvider)
        {
            _db = db;
           _currentUserProvider = currentUserProvider;
        }

        public async Task<IEnumerable<LoanGetAllModel>> GetAllAsync(Guid loginId, LoanFilterDto filter)
        {
            var parameters = new
            {
                SearchText = filter.SearchText,
                Status = (int?)filter.Status,
                StartRowIndex = filter.StartRowIndex,
                EndRowIndex = filter.EndRowIndex,
                SortExpression = filter.SortExpression,
                SortDirection = filter.SortDirection,
                FromDate = filter.FromDate,
                ToDate = filter.ToDate,
                CustomerId = Guid.TryParse(filter.CustomerId.ToString(), out var customerGuid) ? customerGuid : (Guid?)null,
				LoginId = loginId
			};

            IEnumerable<LoanGetAllModel> result = await _db.QueryAsync<LoanGetAllModel, dynamic>(
                "Fin.Loan_GetAll", parameters, CommandType.StoredProcedure);
            return result;
        }

        public async Task<IEnumerable<Loan>> GetLoansByCustomerIdAsync(Guid customerId)
        {
            var current = _currentUserProvider.GetCurrentUser();
            var parameters = new { CustomerId= customerId , LoginId = current.UserId };
                    
            // Fin.Loan_GetAll returns loan list; reuse LoanGetAllModel for mapping then map to Loan domain
            var result = await _db.QueryAsync<LoanGetAllModel, dynamic>("Fin.Loan_GetAll", parameters, CommandType.StoredProcedure);

            var loans = result.Select(r => new Loan
            {
                LoanId = r.LoanId,
                CustomerId = r.CustomerId,
                AccountNumber = r.AccountNumber,
                PrincipalAmount = r.PrincipalAmount,
                InterestRate = 0, // unknown from summary
                StartDate = r.StartDate,
                EndDate = null,
                Status = r.Status ?? LoanManagement.Domain.Enums.LoanStatus.Active
            });

            return loans;
        }

        public async Task<LoanResponseModel?> AddEditAsync(Guid? loanId, Loan loanModel, Guid loginId, CancellationToken cancellationToken = default)
        {
            const string proc = "Fin.Loan_AddEdit";

            // Prepare TVP DataTable for media
            DataTable mediaTable = new DataTable();
            mediaTable.Columns.Add("FilePath", typeof(string));
            mediaTable.Columns.Add("OriginalName", typeof(string));
            mediaTable.Columns.Add("DisplayName", typeof(string));

            // Collect media items from the first collateral (procedure expects a single collateral media TVP)
            var collateral = loanModel.Collaterals?.FirstOrDefault();
            if (collateral != null && collateral.Media != null)
            {
                foreach (var m in collateral.Media)
                {
                    mediaTable.Rows.Add(m.FilePath, m.OriginalName, m.DisplayName);
                }
            }

            var parameters = new DynamicParameters();
            parameters.Add("@LoanId", loanId, DbType.Guid);
            parameters.Add("@CustomerId", loanModel.CustomerId, DbType.Guid);
            parameters.Add("@LoanTypeId", loanModel.LoanTypeId, DbType.Int32);
            parameters.Add("@AccountNumber", null);
            parameters.Add("@PrincipalAmount", loanModel.PrincipalAmount, DbType.Decimal);
            parameters.Add("@InterestRate", loanModel.InterestRate, DbType.Decimal);
            parameters.Add("@StartDate", loanModel.StartDate, DbType.DateTime);
            //parameters.Add("@Status", (int)loanModel.Status, DbType.Int32);
            parameters.Add("@Description", collateral?.Description);

            // TVP parameter - must specify type name matching SQL TVP
            parameters.Add("@Media", mediaTable.AsTableValuedParameter("Fin.CollateralMediaType"));

            parameters.Add("@LoginId", loginId, DbType.Guid);

            // The stored proc returns SELECT 1 AS Status, @LoanId AS LoanId; so use QuerySingle
            var result = await _db.QuerySingleAsync<LoanResponseModel, DynamicParameters>(proc, parameters, CommandType.StoredProcedure, cancellationToken);

			return result;
        }

        public async Task<(LoanGetByIdModel? Loan, IEnumerable<CollateralMedia> Media, IEnumerable<LoanPaymentModel> Payments)> GetByIdAsync(Guid loanId, CancellationToken cancellationToken = default)
        {
            var (loanModel, mediaRows, paymentRows) = await _db.QueryMultipleAsync<LoanGetByIdModel, CollateralMedia, LoanPaymentModel>("Fin.Loan_GetById", new { LoanId = loanId }, CommandType.StoredProcedure, cancellationToken);

            IEnumerable<CollateralMedia> media = mediaRows ?? Enumerable.Empty<CollateralMedia>();
            IEnumerable<LoanPaymentModel> payments = paymentRows ?? Enumerable.Empty<LoanPaymentModel>();

            return (loanModel, media, payments);
        }

        public async Task<LoanInterestSummary?> GetInterestSummaryByIdAsync(Guid loanId, CancellationToken cancellationToken = default)
        {
            var parameters = new { LoanId = loanId };
            LoanInterestSummary? result = await _db.QuerySingleAsync<LoanInterestSummary, object>("Fin.Loan_GetInterestSummaryById", parameters, CommandType.StoredProcedure, cancellationToken);
            return result;
        }
    }
}
