import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '@services/auth.service';
import { APP_CONSTANTS } from '@constants/app.constants';
import { LanguageCode } from '@core/enums/language-code.enum';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  const userJson = sessionStorage.getItem(APP_CONSTANTS.USER_KEY);
  let lang = 'en';

  if (userJson) {
    // For authenticated sessions, prioritize localStorage (reflects manual switches)
    lang = localStorage.getItem('lang') || 'en';

    try {
      const user = JSON.parse(userJson);
      // If localStorage is somehow empty, fallback to the user's preference from Login
      if (!localStorage.getItem('lang') && user.languageCode) {
        const langMap: { [key: number]: string } = {
          [LanguageCode.en]: 'en',
          [LanguageCode.hi]: 'hi'
        };
        lang = langMap[user.languageCode] || 'en';
        localStorage.setItem('lang', lang); // Sync back to localStorage
      }
    } catch (e) {
      console.error('Error parsing user data for language', e);
    }
  } else {
    // For Login page and public APIs, always default to English as requested
    lang = 'en';
  }

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'Accept-Language': lang
      }
    });
  } else {
    req = req.clone({
      setHeaders: {
        'Accept-Language': lang
      }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.logout();
      }
      return throwError(() => error);
    })
  );
};
