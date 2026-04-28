import { HttpClient } from '@angular/common/http';
import { TranslateLoader } from '@ngx-translate/core';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export class MultiTranslateLoader implements TranslateLoader {
  private cache = new Map<string, any>();

  constructor(private http: HttpClient) {}

  public getTranslation(lang: string): Observable<any> {
    if (this.cache.has(lang)) {
      return of(this.cache.get(lang));
    }

    // Load local JSON file
    const local$ = this.http.get(`./assets/i18n/${lang}.json`).pipe(
      catchError(() => {
        console.warn(`Local translation file for ${lang} not found.`);
        return of({});
      })
    );

    // Load remote DB translations
    const remote$ = this.http.get(`${environment.apiUrl}/translations?lang=${lang}`).pipe(
      catchError(() => {
        console.error(`Failed to load remote translations for ${lang}.`);
        return of({});
      })
    );

    return forkJoin([local$, remote$]).pipe(
      map(([local, remote]) => {
        const merged = { ...(local as object), ...(remote as object) };
        this.cache.set(lang, merged);
        return merged;
      })
    );
  }
}
