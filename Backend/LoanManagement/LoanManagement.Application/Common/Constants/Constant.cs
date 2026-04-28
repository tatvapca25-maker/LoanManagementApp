namespace LoanManagement.Application.Common.Constants
{
	public static class Constant
	{
		public static class Auth
		{
			public const string UserNotFound = "Auth.UserNotFound";
			public const string InvalidCredentials = "Auth.InvalidCredentials";
			public const string InvalidEmail = "Auth.InvalidEmail";
			public const string InvalidPassword = "Auth.InvalidPassword";
			public const string PasswordDoesNotMatch = "Auth.PasswordDoesNotMatch";
			public const string PasswordChanged = "Auth.PasswordChanged";
			public const string PasswordChangeFailed = "Auth.PasswordChangeFailed";
			public const string DeactiveUser = "Auth.DeactiveUser";
			public const string MobileRequired = "Auth.MobileRequired";
			public const string MobileAndOtpRequired = "Auth.MobileAndOtpRequired";
			public const string CustomerNotRegistered = "Auth.CustomerNotRegistered";
			public const string OtpCooldown = "Auth.OtpCooldown";
			public const string OtpLimitExceeded = "Auth.OtpLimitExceeded";
			public const string OtpSent = "Auth.OtpSent";
			public const string OtpVerificationFailed = "Auth.OtpVerificationFailed";
		}

		public static class User
		{
			public const string InvalidInput = "User.InvalidInput";
			public const string UserAdded = "User.UserAdded";
			public const string UserUpdated = "User.UserUpdated";
			public const string EmailAlreadyExists = "User.EmailAlreadyExists";
			public const string FirstNameRequired = "User.FirstNameRequired";
			public const string EmailIdRequired = "User.EmailIdRequired";
			public const string PasswordRequired = "User.PasswordRequired";
		}

		public static class Common
		{
			public const string SuccessMsg = "Common.SuccessMsg";
			public const string UnexpectedError = "Common.UnexpectedError";
			public const string ValidationFailed = "Common.ValidationFailed";
		}

		public static class Customer
		{
			public const string Created = "Customer.Created";
			public const string Updated = "Customer.Updated";
			public const string Deleted = "Customer.Deleted";
			public const string NotFound = "Customer.NotFound";
			public const string DuplicateMobile = "Customer.DuplicateMobile";
			public const string InvalidMobileFormat = "Customer.InvalidMobileFormat";
			public const string FirstNameRequired = "Customer.FirstNameRequired";
			public const string FullNameRequired = "Customer.FullNameRequired";
			public const string FullNameTooLong = "Customer.FullNameTooLong";
			public const string InvalidFullNameFormat = "Customer.InvalidFullNameFormat";
			public const string MobileRequired = "Customer.MobileRequired";
			public const string CityRequired = "Customer.CityRequired";
			public const string InvalidGuid = "Customer.InvalidGuid";
			public const string InvalidPageNumber = "Customer.InvalidPageNumber";
			public const string InvalidPageSize = "Customer.InvalidPageSize";
			public const string HasActiveLoans = "Customer.HasActiveLoans";
		}

		public static class Loan
		{
			public const string InvalidLoanId = "Loan.InvalidLoanId";
			public const string LoanNotFound = "Loan.LoanNotFound";
			public const string InvalidPayload = "Loan.InvalidPayload";
			public const string FailedToAddOrUpdateLoan = "Loan.FailedToAddOrUpdateLoan";
		}

		public static class Payment
		{
			public const string InvalidLoanId = "Payment.InvalidLoanId";
			public const string LoanNotFound = "Payment.LoanNotFound";
			public const string InvalidPayload = "Payment.InvalidPayload";
			public const string FailedToAddOrUpdateLoan = "Payment.FailedToAddOrUpdateLoan";
			public const string PaymentAddedSuccess = "Payment.PaymentAddedSuccess";
			public const string PaymentUpdatedSuccess = "Payment.PaymentUpdatedSuccess";
			public const string PaymentFailed = "Payment.PaymentFailed";
		}
	}
}
