import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { API_CONSTANTS } from '@constants/api.constants';
import { ApiResponse, PagedList } from '@models/common.model';
import { LoanStatusReportRequest, LoanStatusReportResponse, CustomerListReportRequest, CustomerListReportResponse, DailyCollectionRequest, DailyCollectionItem, DailyCollectionReportResponse, OutstandingLoansRequest, OutstandingLoansReportResponse } from '@models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  constructor(private apiService: ApiService) {}

  getLoanStatusReport(params: LoanStatusReportRequest): Observable<ApiResponse<PagedList<LoanStatusReportResponse>>> {
    return this.apiService.get<ApiResponse<PagedList<LoanStatusReportResponse>>>(`${API_CONSTANTS.REPORT}/${API_CONSTANTS.LOAN_STATUS}`, params);
  }

  getCustomerListReport(params: CustomerListReportRequest): Observable<ApiResponse<PagedList<CustomerListReportResponse>>> {
    return this.apiService.get<ApiResponse<PagedList<CustomerListReportResponse>>>(`${API_CONSTANTS.REPORT}/${API_CONSTANTS.CUSTOMER_LIST}`, params);
  }

  getDailyCollectionReport(params: DailyCollectionRequest): Observable<ApiResponse<DailyCollectionReportResponse>> {
    return this.apiService.get<ApiResponse<DailyCollectionReportResponse>>(`${API_CONSTANTS.REPORT}/dailycollection`, params);
  }

  getOutstandingLoansReport(params: OutstandingLoansRequest): Observable<ApiResponse<OutstandingLoansReportResponse>> {
    return this.apiService.get<ApiResponse<OutstandingLoansReportResponse>>(`${API_CONSTANTS.REPORT}/outstanding-loans`, params);
  }
}

