import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { APP_CONSTANTS } from '@constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  constructor(private transloco: TranslocoService) {
    let savedLang = localStorage.getItem('lang');
    
    // If no manual selection, try to get from user session (DB value)
    if (!savedLang) {
      const userJson = sessionStorage.getItem(APP_CONSTANTS.USER_KEY);
      if (userJson) {
        try {
          const user = JSON.parse(userJson);
          // 1 = en, 2 = hi
          savedLang = user.languageCode === 2 ? 'hi' : 'en';
          // Save to localStorage so it persists until changed or next login
          if (savedLang) {
            localStorage.setItem('lang', savedLang);
          }
        } catch (e) {
          console.error('Error parsing user session for language preference');
        }
      }
    }
    
    this.transloco.setActiveLang(savedLang || 'en');
  }

  setLanguage(lang: string) {
    this.changeLanguage(lang);
    window.location.reload(); // Reload to refresh all translations and re-trigger interceptors
  }

  changeLanguage(lang: string) {
    localStorage.setItem('lang', lang);
    this.transloco.setActiveLang(lang);
  }

  getCurrentLanguage(): string {
    return this.transloco.getActiveLang() || 'en';
  }
}
