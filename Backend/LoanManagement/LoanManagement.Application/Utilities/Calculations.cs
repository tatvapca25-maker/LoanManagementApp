namespace LoanManagement.Application.Utilities
{
	public static class Calculations
	{
		public static decimal InterestAmountToBePaid(decimal principal, decimal interestRate, DateTime startDate)
		{
            int days = (DateTime.UtcNow.Date - startDate.Date).Days;
			
			decimal interestAmount = 0m;
			if (days <= 360)
			{
				// Simple Interest: (P * R * D) / (100 * 360)
				interestAmount = (principal * interestRate * days) / (100 * 365);
			}
			else 
			{
				#region Monthly Compount Interest Calculation
				// A = P * (1 + (R / (12 * 100))) ^ (Days / 30)
				// Interest = A - P
				// Where:
				// P     = Principal amount
				// R     = Annual Interest Rate (%)
				// Days  = Total number of days between start date and current date
				//
				// Explanation:
				// - Interest is compounded monthly
				// - Each month is considered as 30 days (banking standard)
				// - (Days / 30) converts total days into fractional months 
				#endregion

				// Convert days to months (30-day standard)
				double months = days / 30.0;

				// Monthly interest rate
				double monthlyRate = (double)interestRate / (12 * 100);

				// Compound amount
				double amount = (double)principal * Math.Pow(1 + monthlyRate, months);

				interestAmount = (decimal)amount - principal;
			}

			// Round to 2 decimal places
			return Math.Round(interestAmount, 2);
		}
	}
}
