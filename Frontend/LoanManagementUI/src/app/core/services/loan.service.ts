import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { API_CONSTANTS } from '@constants/api.constants';
import { ApiResponse, PagedList } from '@models/common.model';
import { LoanType, LoanResponseDto, LoanRequestDto, LoanGetAllRequestModel, PaymentRequestDto, LoanInterestSummaryDto } from '@models/loan.model';

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  constructor(private apiService: ApiService) {}

  getInterestSummary(loanId: string): Observable<ApiResponse<LoanInterestSummaryDto>> {
    return this.apiService.get<ApiResponse<LoanInterestSummaryDto>>(`${API_CONSTANTS.LOAN}/${loanId}/${API_CONSTANTS.LOAN_INTEREST_SUMMARY}`);
  }

  getLoanTypes(): Observable<ApiResponse<LoanType[]>> {
    return this.apiService.get<ApiResponse<LoanType[]>>(API_CONSTANTS.LOAN_TYPE);
  }

  getLoanTypeById(id: number): Observable<ApiResponse<LoanType>> {
    return this.apiService.get<ApiResponse<LoanType>>(`${API_CONSTANTS.LOAN_TYPE}/${id}`);
  }

  addLoanType(data: LoanType): Observable<ApiResponse<boolean>> {
    return this.apiService.post<ApiResponse<boolean>>(API_CONSTANTS.LOAN_TYPE, data);
  }

  updateLoanType(data: LoanType): Observable<ApiResponse<boolean>> {
    return this.apiService.put<ApiResponse<boolean>>(`${API_CONSTANTS.LOAN_TYPE}/${data.loanTypeId}`, data);
  }

  // --- LOANS ---
  getLoans(params: LoanGetAllRequestModel): Observable<ApiResponse<PagedList<LoanResponseDto>>> {
    return this.apiService.get<ApiResponse<PagedList<LoanResponseDto>>>(API_CONSTANTS.LOAN, params);
  }

  getLoanById(id: string): Observable<ApiResponse<LoanResponseDto>> {
    return this.apiService.get<ApiResponse<LoanResponseDto>>(`${API_CONSTANTS.LOAN}/${id}`);
  }

  addLoan(data: LoanRequestDto): Observable<ApiResponse<LoanResponseDto>> {
    return this.apiService.post<ApiResponse<LoanResponseDto>>(API_CONSTANTS.LOAN, data);
  }

  updateLoan(id: string, data: LoanRequestDto): Observable<ApiResponse<LoanResponseDto>> {
    return this.apiService.put<ApiResponse<LoanResponseDto>>(`${API_CONSTANTS.LOAN}/${id}`, data);
  }

  uploadDocuments(files: File[]): Observable<ApiResponse<string[]>> {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file, file.name));
    return this.apiService.postFormData<ApiResponse<string[]>>(API_CONSTANTS.LOAN_UPLOAD, formData);
  }

  addPayment(data: PaymentRequestDto): Observable<ApiResponse<string>> {
    return this.apiService.post<ApiResponse<string>>(API_CONSTANTS.PAYMENT, data);
  }

  getPayments(loanId: string): Observable<ApiResponse<any[]>> {
    return this.apiService.get<ApiResponse<any[]>>(`${API_CONSTANTS.PAYMENT}/${loanId}`);
  }
}
