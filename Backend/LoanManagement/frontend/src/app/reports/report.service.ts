import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(private http: HttpClient) {}

  getDailyCollection(fromDate: string, toDate: string) {
    const params = { fromDate, toDate };
    return lastValueFrom(this.http.get<any>('/api/report/dailycollection', { params }));
  }

  getCustomerTransactionHistory(customerId: string, fromDate?: string, toDate?: string) {
    const params: any = { customerId };
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    return lastValueFrom(this.http.get<any>('/api/report/customertransactionhistory', { params }));
  }

  getLoanClosure(fromDate?: string, toDate?: string) {
    const params: any = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    return lastValueFrom(this.http.get<any>('/api/report/loanclosure', { params }));
  }
}
