import { LanguageCode } from '../enums/language-code.enum';
import { BaseFilterRequest } from './common.model';
export { LanguageCode };

export interface CustomerResponseDto {
  customerId: string;
  fullName: string;
  mobile: string;
  address: string | null;
  city: string | null;
  isActive: boolean;
  languageCode: LanguageCode;
  activeLoans: number;
}

export interface CustomerGetAllRequestModel extends BaseFilterRequest {
  customerId?: string;
  searchText?: string;
  fullName?: string;
  mobile?: string;
  city?: string;
}

export interface CustomerUpsertModel {
  customerId?: string; // null/undefined for Add
  fullName: string;
  mobile: string;
  address: string | null;
  city: string | null;
  languageCode: LanguageCode;
}

export interface LoanResponseDto {
  loanId: string;
  accountNumber: string;
  principalAmount: number;
  interestRate: number;
  startDate: string;
  endDate: string | null;
  status: string;
}
