import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { ApiService } from '@services/api.service';
import { LanguageService } from '@services/language.service';
import { ROUTE_CONSTANTS } from '@constants/route.constants';
import { User } from '@models/user.model';
import { AuthResponse } from '@models/authresponse.model';
import { ApiResponse } from '@models/common.model';
import { APP_CONSTANTS } from '@constants/app.constants';
import { API_CONSTANTS } from '@constants/api.constants';
import { UserRole } from '@core/enums/user-role.enum';
import { LanguageCode } from '@core/enums/language-code.enum';

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private userSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public user$ = this.userSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private router: Router,
    public languageService: LanguageService
  ) { }

  login(credentials: any): Observable<AuthResponse> {
    return this.apiService.post<ApiResponse<AuthResponse>>(API_CONSTANTS.LOGIN, credentials).pipe(
      map((response) => {
        if (response.success && response.data) {
          this.setSession(response.data);
          return response.data;
        } else {
          throw response.message || 'Login failed';
        }
      })
    );
  }

  logout(): void {
    const isCustomer = this.isCustomer();
    sessionStorage.removeItem(APP_CONSTANTS.TOKEN_KEY);
    sessionStorage.removeItem(APP_CONSTANTS.USER_KEY);
    this.userSubject.next(null);
    
    // Reset language to English on logout
    this.languageService.changeLanguage('en');

    if (isCustomer) {
      this.router.navigate([ROUTE_CONSTANTS.CUSTOMER_LOGIN]);
    } else {
      this.router.navigate([ROUTE_CONSTANTS.ADMIN_LOGIN]);
    }
  }

  sendOtp(mobile: string): Observable<ApiResponse<any>> {
    return this.apiService.post<ApiResponse<any>>(API_CONSTANTS.SEND_OTP, { mobileNumber: mobile });
  }

  verifyOtp(mobile: string, otp: string): Observable<AuthResponse> {
    return this.apiService.post<ApiResponse<AuthResponse>>(API_CONSTANTS.VERIFY_OTP, { mobileNumber: mobile, otpCode: otp }).pipe(
      map((response) => {
        if (response.success && response.data) {
          this.setSession(response.data);
          return response.data;
        } else {
          throw response.message || 'OTP verification failed';
        }
      })
    );
  }

  private setSession(authResult: AuthResponse): void {
    sessionStorage.setItem(APP_CONSTANTS.TOKEN_KEY, authResult.accessToken);
    const user: User = {
      userId: authResult.userId,
      emailId: authResult.emailId,
      firstName: authResult.firstName,
      lastName: authResult.lastName,
      role: authResult.role,
      languageCode: authResult.languageCode
    };
    sessionStorage.setItem(APP_CONSTANTS.USER_KEY, JSON.stringify(user));

    // Set language in localStorage for interceptor and UI
    const langMap: { [key: number]: string } = {
      [LanguageCode.en]: 'en',
      [LanguageCode.hi]: 'hi'
    };
    const lang = langMap[authResult.languageCode] || 'en';
    this.languageService.changeLanguage(lang);

    this.userSubject.next(user);
  }

  public getToken(): string | null {
    return sessionStorage.getItem(APP_CONSTANTS.TOKEN_KEY);
  }

  changePassword(data: ChangePasswordRequest): Observable<ApiResponse<any>> {
    return this.apiService.post<ApiResponse<any>>(API_CONSTANTS.CHANGE_PASSWORD, data);
  }

  public isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private getStoredUser(): User | null {
    const userJson = sessionStorage.getItem(APP_CONSTANTS.USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  public getUserRole(): UserRole | null {
    const user = this.userSubject.value;
    return user ? user.role : null;
  }

  public isAdmin(): boolean {
    return this.getUserRole() === UserRole.Admin;
  }

  public isOperator(): boolean {
    return this.getUserRole() === UserRole.Operator;
  }

  public isCustomer(): boolean {
    return this.getUserRole() === UserRole.Customer;
  }

  public updateLocalUser(user: Partial<User>): void {
    const current = this.userSubject.value;
    if (current) {
      const updated = { ...current, ...user };
      sessionStorage.setItem(APP_CONSTANTS.USER_KEY, JSON.stringify(updated));
      
      // Trigger language change if languageCode is updated
      if (user.languageCode !== undefined && user.languageCode !== current.languageCode) {
        const langMap: { [key: number]: string } = {
          [LanguageCode.en]: 'en',
          [LanguageCode.hi]: 'hi'
        };
        const lang = langMap[user.languageCode] || 'en';
        this.languageService.changeLanguage(lang);
      }

      this.userSubject.next(updated);
    }
  }
}
