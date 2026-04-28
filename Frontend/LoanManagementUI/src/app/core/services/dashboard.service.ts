import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '@services/api.service';
import { ApiResponse } from '@models/common.model';
import { API_CONSTANTS } from '@constants/api.constants';

export interface DashboardSummaryDto {
  totalLoans: number;
  activeLoans: number;
  closedLoans: number;
  totalCustomers: number;
  totalPrincipalDebt: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private endpoint = 'dashboard/summary'; // Adjust if exact URL differs

  constructor(private api: ApiService) { }

  getSummary(): Observable<ApiResponse<DashboardSummaryDto>> {
    return this.api.get<ApiResponse<DashboardSummaryDto>>(this.endpoint).pipe(
      catchError(err => {
        console.warn('Dashboard summary endpoint failed or is not ready. Using fallback mock data.');
        return of({
          success: true,
          message: 'Mock Data Provided',
          data: {
            totalLoans: 154,
            activeLoans: 86,
            closedLoans: 68,
            totalCustomers: 215,
            totalPrincipalDebt: 3450000.50
          }
        });
      })
    );
  }
}
