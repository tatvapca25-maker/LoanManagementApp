import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@services/api.service';
import { ApiResponse, PagedList } from '@models/common.model';
import { UserResponseModel, UserGetAllRequestModel, UserUpsertModel } from '@models/user.model';
import { API_CONSTANTS } from '@constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private endpoint = API_CONSTANTS.USER;

  constructor(private api: ApiService) { }

  getAll(params: UserGetAllRequestModel): Observable<ApiResponse<PagedList<UserResponseModel>>> {
    return this.api.get<ApiResponse<PagedList<UserResponseModel>>>(this.endpoint, params);
  }

  getById(id: string): Observable<ApiResponse<UserResponseModel>> {
    return this.api.get<ApiResponse<UserResponseModel>>(`${this.endpoint}/${id}`);
  }

  addEdit(user: UserUpsertModel): Observable<ApiResponse<string>> {
    return this.api.post<ApiResponse<string>>(this.endpoint, user);
  }

  // Backend doesn't have delete in controller yet, but we'll implement it here for consistency
  delete(id: string): Observable<ApiResponse<boolean>> {
    return this.api.delete<ApiResponse<boolean>>(`${this.endpoint}/${id}`);
  }
}
