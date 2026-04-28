import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from '@core/interceptors/auth.interceptor';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideTransloco } from '@ngneat/transloco';
import { MultiTranslationLoader } from '@core/i18n/multi-translation.loader';
import { isDevMode } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideCharts(withDefaultRegisterables()),
    provideTransloco({
      config: {
        availableLangs: ['en', 'hi'],
        defaultLang: localStorage.getItem('lang') || 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: MultiTranslationLoader
    })
  ]
};
