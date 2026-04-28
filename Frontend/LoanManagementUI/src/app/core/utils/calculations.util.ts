export class Calculations {
  public static CalculateDays(startDate: Date | string, endDate: Date | string, isFirstInstallment: boolean = false): number {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);

    // Calculate total days (Difference in milliseconds converted to days)
    const timeDiff = end.getTime() - start.getTime();
    let days = Math.max(0, Math.ceil(timeDiff / (1000 * 3600 * 24)));

    // If Days less than equal to 30 then Minimum 30 days will be considered for first installment
    if (isFirstInstallment && days <= 30) {
      days = 30;
    }
    return days;
  }

  public static InterestAmountToBePaid(principal: number, interestRate: number, startDate: Date | string,
    endDate: Date | string, isFirstInstallment: boolean = false): number {

    const days = this.CalculateDays(startDate, endDate, isFirstInstallment);
    let interestAmount = 0;

    if (days <= 360) {
      // Simple Interest: (P * R * D) / (100 * 365)
      interestAmount = (principal * interestRate * days) / (100 * 365);
    } else {
      // Convert days to months (30-day standard)
      const months = days / 30.0;

      // Monthly interest rate
      const monthlyRate = interestRate / (12 * 100);

      // Compound amount
      const amount = principal * Math.pow(1 + monthlyRate, months);

      interestAmount = amount - principal;
    }

    // Round to 2 decimal places
    return Math.round(interestAmount * 100) / 100;
  }

  public static CalculateFinancialSummary(principal: number, interestAmount: number, paidAmount: number) {
    const principalPaid = Math.max(0, paidAmount - interestAmount);
    const totalDue = principal + interestAmount;
    const remainingBalance = Math.max(0, totalDue - paidAmount);

    return {
      principalPaid,
      totalDue,
      remainingBalance
    };
  }
}
