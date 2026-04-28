import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@services/api.service';
import { ApiResponse, PagedList } from '@models/common.model';
import { CustomerResponseDto, CustomerGetAllRequestModel, CustomerUpsertModel, LoanResponseDto } from '@models/customer.model';
import { API_CONSTANTS } from '@constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private endpoint = API_CONSTANTS.CUSTOMER;

  constructor(private api: ApiService) { }

  getAll(params: CustomerGetAllRequestModel): Observable<ApiResponse<PagedList<CustomerResponseDto>>> {
    return this.api.get<ApiResponse<PagedList<CustomerResponseDto>>>(this.endpoint, params);
  }

  getById(id: string): Observable<ApiResponse<CustomerResponseDto>> {
    return this.api.get<ApiResponse<CustomerResponseDto>>(`${this.endpoint}/${id}`);
  }

  getDropdown(): Observable<ApiResponse<any[]>> {
    return this.api.get<ApiResponse<any[]>>(`${this.endpoint}/list`);
  }

  getLoans(id: string): Observable<ApiResponse<LoanResponseDto[]>> {
    return this.api.get<ApiResponse<LoanResponseDto[]>>(`${this.endpoint}/${id}/loans`);
  }

  addEdit(customer: CustomerUpsertModel, id?: string): Observable<ApiResponse<any>> {
    if (id) {
      return this.api.put<ApiResponse<any>>(`${this.endpoint}/${id}`, customer);
    }
    return this.api.post<ApiResponse<any>>(this.endpoint, customer);
  }

  delete(id: string): Observable<ApiResponse<any>> {
    return this.api.delete<ApiResponse<any>>(`${this.endpoint}/${id}`);
  }

  searchCities(query: string): Observable<string[]> {
    return this.api.get<string[]>(`${this.endpoint}/searchCity`, { query });
  }
}
