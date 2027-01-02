import {
  ApplicationConfig,
  PLATFORM_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, provideRouter, withNavigationErrorHandler } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { filter } from 'rxjs';

import { routes } from './app.routes';
import { API_BASE_URL, SITE_URL } from './core/config/app-tokens';
import { authInterceptor } from './core/auth/auth.interceptor';
import { ToastService } from './core/toast/toast.service';
import { clearLoadErrorMark, handleLoadError } from './core/router/load-error';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withNavigationErrorHandler((error) => {
        if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
        const translate = inject(TranslateService);
        const toast = inject(ToastService);
        handleLoadError(error, {
          storage: sessionStorage,
          online: navigator.onLine,
          assign: (url) => document.location.assign(url),
          notify: () => toast.error(translate.instant('errors.pageLoadFailed')),
        });
      }),
    ),
    provideAppInitializer(() => {
      if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
      inject(Router)
        .events.pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => clearLoadErrorMark(sessionStorage));
    }),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideClientHydration(withEventReplay()),
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    { provide: SITE_URL, useValue: environment.siteUrl },
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: '/assets/i18n/', suffix: '.json' }),
      fallbackLang: 'en',
    }),
  ],
};
