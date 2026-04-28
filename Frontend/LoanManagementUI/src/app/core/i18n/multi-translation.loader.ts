import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslocoLoader, Translation } from '@ngneat/transloco';
import { catchError, forkJoin, map, of } from 'rxjs';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class MultiTranslationLoader implements TranslocoLoader {
  constructor(private http: HttpClient) { }

  getTranslation(lang: string) {
    // 1. Fetch Local JSON
    const local$ = this.http.get<Translation>(`./assets/i18n/${lang}.json`).pipe(
      catchError(() => of({})) // Fallback if file missing
    );

    // 2. Fetch DB Overrides (Remote values overwrite local values)
    const remote$ = this.http.get<Translation>(`${environment.apiUrl}/translations`).pipe(
      catchError(() => of({})) // If API is down, app still works!
    );

    // 3. Merge them
    return forkJoin([local$, remote$]).pipe(
      map(([local, remote]) => {
        const merged: any = { ...local };
        const remoteData = remote as any;

        // Loop through remote keys and merge objects or replace primitives
        Object.keys(remoteData).forEach(key => {
          const value = remoteData[key];
          
          if (key.includes('.')) {
            // Handle nested keys like "ROLE.ADMIN"
            const parts = key.split('.');
            let current = merged;
            
            for (let i = 0; i < parts.length - 1; i++) {
              const part = parts[i];
              if (!current[part] || typeof current[part] !== 'object') {
                current[part] = {};
              }
              current = current[part];
            }
            
            current[parts[parts.length - 1]] = value;
          } else {
            // Handle top-level keys or objects
            const localVal = merged[key];
            if (typeof value === 'object' && value !== null &&
                typeof localVal === 'object' && localVal !== null &&
                !Array.isArray(value)) {
              merged[key] = { ...localVal, ...value };
            } else {
              merged[key] = value;
            }
          }
        });

        return merged as Translation;
      })
    );
  }
}
