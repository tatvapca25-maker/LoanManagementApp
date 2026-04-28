import { LoanStatus } from '@enums/loan.enum';
import { BaseFilterRequest } from './common.model';

export interface LoanListDto {
    loanId: string;
    customerId?: string;
    customerName: string;
    loanTypeName: string;
    accountNumber: string;
    principalAmount: number;
    outstandingPrincipal: number;
    interestRate: number;
    startDate: string | Date;
    status: string;
    isFirstInstallment: boolean;
    totalInterestPaid: number;
}


export interface LoanType {
    loanTypeId: number;
    name: string;
    description: string;
}

export interface CollateralMedia {
    collateralMediaId?: string;
    collateralId?: string;
    filePath: string;
    originalName: string;
    displayName: string;
}

export interface PaymentDetail {
    paymentId: string;
    interestPaid: number;
    principalPaid: number;
    paymentAmount: number;
    paymentDate: string | Date;
    paymentMode: string;
    loanStartDate?: string;
}

export interface LoanResponseDto {
    loanId: string;
    customerId: string;
    customerName?: string;
    loanTypeId: number;
    loanTypeName?: string;
    accountNumber: string;
    principalAmount: number;
    outstandingPrincipal: number;
    interestRate: number;
    startDate: string | Date;
    endDate?: string | Date | null;
    status: string; // "Active" or "Closed"
    collateralId?: string;
    description?: string;
    media?: CollateralMedia[];
    payments?: PaymentDetail[];
    isFirstInstallment: boolean;
    totalInterestPaid: number;
    createdDate?: string | Date;
}

export interface LoanRequestDto {
    loanId?: string; // null for add
    customerId: string;
    loanTypeId: number;
    accountNumber: string;
    principalAmount: number;
    interestRate: number;
    startDate: string | Date; // ISO string
    status: LoanStatus;
    description?: string;
    media?: CollateralMedia[];
}

export interface LoanGetAllRequestModel extends BaseFilterRequest {
    status?: LoanStatus;
    customerId?: string;
}

export interface PaymentRequestDto {
    loanId: string;
    interestPaid: number;
    paymentAmount: number;
    paymentDate: string | Date;
    paymentMode: string;
    referenceNo?: string;
    loanStartDate: string | Date;
}

export interface LoanInterestSummaryDto {
    loanId: string;
    customerName: string;
    accountNumber: string;
    interestRate: number;
    principalAmount: number;
    interestAmount: number;
    startDate: string | Date;
    loanTypeName: string;
}
