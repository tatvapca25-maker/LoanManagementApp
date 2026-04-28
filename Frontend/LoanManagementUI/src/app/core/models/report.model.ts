import { PagedList } from './common.model';

export interface LoanStatusReportRequest {
    Status?: number;
    FromDate?: string;
    ToDate?: string;
    PageNumber?: number;
    PageSize?: number;
}

export interface LoanStatusReportResponse {
    loanId: string;
    accountNumber: string;
    fullName: string;
    principalAmount: number;
    interestRate: number;
    startDate: string;
    endDate?: string;
    status: string;
}

export interface CustomerListReportRequest {
    SearchText?: string;
    FromDate?: string;
    ToDate?: string;
    UserId?: string;
    PageNumber?: number;
    PageSize?: number;
}

export interface CustomerListReportResponse {
    customerId: string;
    fullName: string;
    mobile: string;
    address?: string;
    city?: string;
    activeLoans: number;
    isActive: boolean;
    totalRecords: number;
    createdAt: string;
    createdBy?: string;
    updatedAt?: string | null;
    updatedBy?: string | null;
}

export interface DailyCollectionRequest {
    FromDate: string;
    ToDate: string;
    UserId?: string;
    CustomerId?: string;
    PageNumber?: number;
    PageSize?: number;
}

export interface DailyCollectionItem {
    paymentDate: string;
    customerName: string;
    mobile: string;
    accountNumber: string;
    paymentMode: string;
    principalPaid: number;
    interestPaid: number;
    paymentAmount: number;
    collectedBy: string;
}

export interface DailyCollectionReportResponse {
    result: PagedList<DailyCollectionItem>;
    totalCollection: number;
    totalPrincipal: number;
    totalInterest: number;
}

export interface OutstandingLoansRequest {
    FromDate?: string;
    ToDate?: string;
    CustomerId?: string;
    Status?: number;
}

export interface OutstandingLoanItem {
    loanId: string;
    accountNumber: string;
    customerName: string;
    mobile: string;
    principalAmount: number;
    totalPrincipalPaid: number;
    totalInterestPaid: number;
    outstandingPrincipal: number;
    totalPaidAmount: number;
    startDate: string;
    endDate?: string;
    overdueDays: number;
    loanStatus: string;
}

export interface OutstandingLoansSummary {
    totalOutstanding: number;
    totalPrincipalPaid: number;
    totalInterestPaid: number;
    totalLoans: number;
}

export interface OutstandingLoansReportResponse {
    summary: OutstandingLoansSummary;
    data: OutstandingLoanItem[];
}


